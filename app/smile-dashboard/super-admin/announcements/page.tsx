'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Announcements() {
  const [loading, setLoading] = useState(true)
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    target_audience: 'all',
    publish_date: '',
    status: 'draft'
  })

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .order('publish_date', { ascending: false })

      if (data) setAnnouncements(data)
    } catch (error) {
      toast.error('Failed to load announcements')
    } finally {
      setLoading(false)
    }
  }

  const addAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.content) {
      toast.error('Title and content are required')
      return
    }

    try {
      const { error } = await supabase
        .from('announcements')
        .insert(newAnnouncement)

      if (error) throw error
      toast.success('Announcement added')
      setNewAnnouncement({
        title: '',
        content: '',
        target_audience: 'all',
        publish_date: '',
        status: 'draft'
      })
      fetchAnnouncements()
    } catch (error) {
      toast.error('Failed to add announcement')
    }
  }

  const updateAnnouncement = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Announcement updated')
      fetchAnnouncements()
    } catch (error) {
      toast.error('Failed to update announcement')
    }
  }

  const deleteAnnouncement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Announcement deleted')
      fetchAnnouncements()
    } catch (error) {
      toast.error('Failed to delete announcement')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Announcements</h2>
          <p className="text-smile-charcoal/60">Manage organization announcements</p>
        </div>
        <Button onClick={fetchAnnouncements} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Announcement */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Announcement</CardTitle>
          <CardDescription>Create a new announcement</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <Label>Title</Label>
              <Input
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                placeholder="Announcement title"
              />
            </div>
            <div className="md:col-span-3">
              <Label>Content</Label>
              <Textarea
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                rows={5}
                placeholder="Announcement content..."
              />
            </div>
            <div>
              <Label>Target Audience</Label>
              <select
                value={newAnnouncement.target_audience}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, target_audience: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="all">All Users</option>
                <option value="staff">Staff Only</option>
                <option value="members">Members Only</option>
                <option value="volunteers">Volunteers Only</option>
              </select>
            </div>
            <div>
              <Label>Publish Date</Label>
              <Input
                type="date"
                value={newAnnouncement.publish_date}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, publish_date: e.target.value })}
              />
            </div>
            <div>
              <Label>Status</Label>
              <select
                value={newAnnouncement.status}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, status: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button onClick={addAnnouncement} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Announcement
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Announcements */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Announcements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Target Audience</TableHead>
                <TableHead>Publish Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {announcements.map((announcement) => (
                <TableRow key={announcement.id}>
                  <TableCell className="font-medium">{announcement.title}</TableCell>
                  <TableCell className="capitalize">{announcement.target_audience}</TableCell>
                  <TableCell>{new Date(announcement.publish_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <select
                      value={announcement.status}
                      onChange={(e) => updateAnnouncement(announcement.id, { status: e.target.value })}
                      className="px-2 py-1 rounded border border-gray-300 text-sm"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteAnnouncement(announcement.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
