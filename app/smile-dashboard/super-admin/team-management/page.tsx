'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { RefreshCw, Upload, X, Plus, Trash2, Edit } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function TeamManagementPage() {
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingMember, setEditingMember] = useState<any>(null)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    role: '',
    position: '',
    short_description: '',
    full_bio: '',
    image_url: ''
  })

  const fetchTeamMembers = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('team_members')
        .select('*')
        .order('display_order')

      if (data) setTeamMembers(data)
    } catch (error) {
      toast.error('Failed to load team members')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeamMembers()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingMember) {
        await supabase
          .from('team_members')
          .update({
            full_name: formData.full_name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            position: formData.position,
            short_description: formData.short_description,
            full_bio: formData.full_bio,
            image_url: formData.image_url
          })
          .eq('id', editingMember.id)
        toast.success('Team member updated successfully')
      } else {
        await supabase
          .from('team_members')
          .insert({
            full_name: formData.full_name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            position: formData.position,
            short_description: formData.short_description,
            full_bio: formData.full_bio,
            image_url: formData.image_url,
            display_order: teamMembers.length
          })
        toast.success('Team member added successfully')
      }
      fetchTeamMembers()
      resetForm()
    } catch (error) {
      toast.error('Failed to save team member')
    }
  }

  const handleDelete = async (id: string, imageUrl: string) => {
    if (!confirm('Are you sure you want to delete this team member?')) return
    
    try {
      if (imageUrl) {
        await deleteImage(imageUrl)
      }
      await supabase.from('team_members').delete().eq('id', id)
      toast.success('Team member deleted successfully')
      fetchTeamMembers()
    } catch (error) {
      toast.error('Failed to delete team member')
    }
  }

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      await supabase.from('team_members').update({ is_active: isActive }).eq('id', id)
      toast.success('Team member status updated')
      fetchTeamMembers()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const resetForm = () => {
    setFormData({
      full_name: '',
      email: '',
      phone: '',
      role: '',
      position: '',
      short_description: '',
      full_bio: '',
      image_url: ''
    })
    setEditingMember(null)
    setShowAddForm(false)
  }

  const handleEdit = (member: any) => {
    setEditingMember(member)
    setFormData({
      full_name: member.full_name,
      email: member.email,
      phone: member.phone,
      role: member.role,
      position: member.position,
      short_description: member.short_description,
      full_bio: member.full_bio,
      image_url: member.image_url
    })
    setShowAddForm(true)
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Team Management</h2>
          <p className="text-smile-charcoal/60">Add and manage team members</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchTeamMembers} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddForm(true)} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Team Member
          </Button>
        </div>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingMember ? 'Edit Team Member' : 'Add New Team Member'}</CardTitle>
            <CardDescription>
              {editingMember ? 'Update team member information' : 'Add a new team member to display on the website'}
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
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role *</Label>
                  <Input
                    id="role"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    required
                    placeholder="e.g., Founder & CEO, Patron, Board Chair"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="position">Position/Title</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="e.g., Executive Director"
                />
              </div>

              <div>
                <Label htmlFor="short_description">Short Description *</Label>
                <Textarea
                  id="short_description"
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  required
                  placeholder="Brief description for the card preview (2-3 lines)"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="full_bio">Full Bio</Label>
                <Textarea
                  id="full_bio"
                  value={formData.full_bio}
                  onChange={(e) => setFormData({ ...formData, full_bio: e.target.value })}
                  placeholder="Complete biography for the Read More modal"
                  rows={5}
                />
              </div>

              <div>
                <Label>Profile Image</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      try {
                        const url = await uploadImage(file)
                        setFormData({ ...formData, image_url: url })
                        toast.success('Image uploaded successfully')
                      } catch (error) {
                        toast.error('Failed to upload image')
                      }
                    }
                  }}
                  className="mt-2"
                />
                {formData.image_url && (
                  <div className="mt-4 relative inline-block">
                    <img
                      src={formData.image_url}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-smile-purple"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteImage(formData.image_url)
                          setFormData({ ...formData, image_url: '' })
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

              <div className="flex gap-2">
                <Button type="submit">
                  {editingMember ? 'Update' : 'Add'} Team Member
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {teamMembers.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-smile-charcoal/60">
              No team members added yet
            </CardContent>
          </Card>
        ) : (
          teamMembers.map((member) => (
            <Card key={member.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {member.image_url && (
                      <img
                        src={member.image_url}
                        alt={member.full_name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <CardTitle>{member.full_name}</CardTitle>
                      <CardDescription>{member.role} {member.position && `• ${member.position}`}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={member.is_active}
                      onCheckedChange={(checked) => toggleActive(member.id, checked)}
                    />
                    <Button size="sm" variant="outline" onClick={() => handleEdit(member)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(member.id, member.image_url)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-smile-charcoal/70 line-clamp-2">
                  {member.short_description}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
