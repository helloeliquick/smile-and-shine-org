'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { RefreshCw, Upload, X, Plus, Trash2, Edit, Search, Filter, Crown, Building2, Briefcase, Users, HeartHandshake } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const CATEGORIES = [
  { value: 'patron', label: 'Patron', icon: Crown },
  { value: 'board_of_directors', label: 'Board of Directors', icon: Building2 },
  { value: 'executive_leadership', label: 'Executive Leadership', icon: Briefcase },
  { value: 'staff_management', label: 'Staff & Management', icon: Users },
  { value: 'foundation_members', label: 'Foundation Members', icon: HeartHandshake },
  { value: 'volunteers', label: 'Volunteers', icon: HeartHandshake },
]

export default function LeadershipManagementPage() {
  const [profiles, setProfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProfile, setEditingProfile] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [formData, setFormData] = useState({
    full_name: '',
    profile_photo_url: '',
    category: '',
    position_title: '',
    department: '',
    short_biography: '',
    display_order: 0,
    linkedin_url: '',
    email: '',
    is_published: false,
    is_active: true
  })

  const fetchProfiles = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('leadership_profiles')
        .select('*')
        .order('category, display_order, created_at')

      if (data) setProfiles(data)
    } catch (error) {
      toast.error('Failed to load leadership profiles')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfiles()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingProfile) {
        await supabase
          .from('leadership_profiles')
          .update({
            full_name: formData.full_name,
            profile_photo_url: formData.profile_photo_url,
            category: formData.category,
            position_title: formData.position_title,
            department: formData.department,
            short_biography: formData.short_biography,
            display_order: formData.display_order,
            linkedin_url: formData.linkedin_url,
            email: formData.email,
            is_published: formData.is_published,
            is_active: formData.is_active
          })
          .eq('id', editingProfile.id)
        toast.success('Leadership profile updated successfully')
      } else {
        await supabase
          .from('leadership_profiles')
          .insert({
            full_name: formData.full_name,
            profile_photo_url: formData.profile_photo_url,
            category: formData.category,
            position_title: formData.position_title,
            department: formData.department,
            short_biography: formData.short_biography,
            display_order: formData.display_order,
            linkedin_url: formData.linkedin_url,
            email: formData.email,
            is_published: formData.is_published,
            is_active: formData.is_active
          })
        toast.success('Leadership profile added successfully')
      }
      fetchProfiles()
      resetForm()
    } catch (error) {
      toast.error('Failed to save leadership profile')
    }
  }

  const handleDelete = async (id: string, imageUrl: string) => {
    if (!confirm('Are you sure you want to delete this leadership profile?')) return

    try {
      if (imageUrl) {
        await deleteImage(imageUrl)
      }
      await supabase.from('leadership_profiles').delete().eq('id', id)
      toast.success('Leadership profile deleted successfully')
      fetchProfiles()
    } catch (error) {
      toast.error('Failed to delete leadership profile')
    }
  }

  const togglePublish = async (id: string, isPublished: boolean) => {
    try {
      await supabase.from('leadership_profiles').update({ is_published: isPublished }).eq('id', id)
      toast.success('Publication status updated')
      fetchProfiles()
    } catch (error) {
      toast.error('Failed to update publication status')
    }
  }

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      await supabase.from('leadership_profiles').update({ is_active: isActive }).eq('id', id)
      toast.success('Active status updated')
      fetchProfiles()
    } catch (error) {
      toast.error('Failed to update active status')
    }
  }

  const resetForm = () => {
    setFormData({
      full_name: '',
      profile_photo_url: '',
      category: '',
      position_title: '',
      department: '',
      short_biography: '',
      display_order: 0,
      linkedin_url: '',
      email: '',
      is_published: false,
      is_active: true
    })
    setEditingProfile(null)
    setShowAddForm(false)
  }

  const handleEdit = (profile: any) => {
    setEditingProfile(profile)
    setFormData({
      full_name: profile.full_name,
      profile_photo_url: profile.profile_photo_url || '',
      category: profile.category,
      position_title: profile.position_title,
      department: profile.department || '',
      short_biography: profile.short_biography || '',
      display_order: profile.display_order || 0,
      linkedin_url: profile.linkedin_url || '',
      email: profile.email || '',
      is_published: profile.is_published,
      is_active: profile.is_active
    })
    setShowAddForm(true)
  }

  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = profile.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         profile.position_title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || profile.category === filterCategory
    const matchesStatus = filterStatus === 'all' ||
                         (filterStatus === 'published' && profile.is_published) ||
                         (filterStatus === 'draft' && !profile.is_published) ||
                         (filterStatus === 'active' && profile.is_active) ||
                         (filterStatus === 'inactive' && !profile.is_active)
    return matchesSearch && matchesCategory && matchesStatus
  })

  const stats = {
    total: profiles.length,
    board: profiles.filter(p => p.category === 'board_of_directors').length,
    executive: profiles.filter(p => p.category === 'executive_leadership').length,
    staff: profiles.filter(p => p.category === 'staff_management').length,
    members: profiles.filter(p => p.category === 'foundation_members').length,
    volunteers: profiles.filter(p => p.category === 'volunteers').length,
    published: profiles.filter(p => p.is_published).length,
    draft: profiles.filter(p => !p.is_published).length
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Leadership Management</h2>
          <p className="text-smile-charcoal/60">Add and manage leadership profiles</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchProfiles} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddForm(true)} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add New Person
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">Total Profiles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-smile-purple">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">Published</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-smile-green">{stats.published}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">Drafts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-smile-charcoal">{stats.draft}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">Staff</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-smile-purple">{stats.staff}</div>
          </CardContent>
        </Card>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingProfile ? 'Edit Leadership Profile' : 'Add New Person'}</CardTitle>
            <CardDescription>
              {editingProfile ? 'Update leadership profile information' : 'Add a new leadership profile to display on the website'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="position_title">Position / Title *</Label>
                  <Input
                    id="position_title"
                    value={formData.position_title}
                    onChange={(e) => setFormData({ ...formData, position_title: e.target.value })}
                    required
                    placeholder="e.g., Board Chairperson, Executive Director"
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., Finance, Programmes"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="short_biography">Short Biography</Label>
                <Textarea
                  id="short_biography"
                  value={formData.short_biography}
                  onChange={(e) => setFormData({ ...formData, short_biography: e.target.value })}
                  placeholder="Brief biography (optional)"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="display_order">Display Order</Label>
                  <Input
                    id="display_order"
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    placeholder="0 = last"
                  />
                </div>
                <div>
                  <Label htmlFor="linkedin_url">LinkedIn Profile</Label>
                  <Input
                    id="linkedin_url"
                    type="url"
                    value={formData.linkedin_url}
                    onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email (Private)</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@example.com"
                />
              </div>

              <div>
                <Label>Profile Photo</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      try {
                        const url = await uploadImage(file)
                        setFormData({ ...formData, profile_photo_url: url })
                        toast.success('Image uploaded successfully')
                      } catch (error) {
                        toast.error('Failed to upload image')
                      }
                    }
                  }}
                  className="mt-2"
                />
                {formData.profile_photo_url && (
                  <div className="mt-4 relative inline-block">
                    <img
                      src={formData.profile_photo_url}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-smile-purple"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteImage(formData.profile_photo_url)
                          setFormData({ ...formData, profile_photo_url: '' })
                          toast.success('Image deleted')
                        } catch (error) {
                          toast.error('Failed to delete image')
                        }
                      }}
                      className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full hover:bg-red-500/80"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                  />
                  <Label htmlFor="is_published">Published</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label htmlFor="is_active">Active</Label>
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit">
                  {editingProfile ? 'Update' : 'Save'} Profile
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-smile-charcoal/40 w-4 h-4" />
              <Input
                placeholder="Search by name or position..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Profiles List */}
      <div className="grid gap-4">
        {filteredProfiles.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-smile-charcoal/60">
              No leadership profiles found
            </CardContent>
          </Card>
        ) : (
          filteredProfiles.map((profile) => (
            <Card key={profile.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {profile.profile_photo_url && (
                      <img
                        src={profile.profile_photo_url}
                        alt={profile.full_name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <CardTitle>{profile.full_name}</CardTitle>
                      <CardDescription>
                        {CATEGORIES.find(c => c.value === profile.category)?.label} • {profile.position_title}
                        {profile.department && ` • ${profile.department}`}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded ${profile.is_published ? 'bg-smile-green/10 text-smile-green' : 'bg-gray-100 text-gray-600'}`}>
                      {profile.is_published ? 'Published' : 'Draft'}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${profile.is_active ? 'bg-smile-purple/10 text-smile-purple' : 'bg-red-100 text-red-600'}`}>
                      {profile.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-smile-charcoal/70 line-clamp-2">
                    {profile.short_biography || 'No biography provided'}
                  </p>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={profile.is_published}
                      onCheckedChange={(checked) => togglePublish(profile.id, checked)}
                    />
                    <Button size="sm" variant="outline" onClick={() => handleEdit(profile)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(profile.id, profile.profile_photo_url)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
