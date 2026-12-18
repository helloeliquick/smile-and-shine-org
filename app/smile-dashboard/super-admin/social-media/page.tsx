'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Save, Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function SocialMediaLinks() {
  const [loading, setLoading] = useState(true)
  const [links, setLinks] = useState<any[]>([])
  const [newLink, setNewLink] = useState({
    platform: '',
    url: '',
    username: '',
    is_active: true,
    display_order: 0
  })

  useEffect(() => {
    fetchLinks()
  }, [])

  const fetchLinks = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('social_media_links')
        .select('*')
        .order('display_order')

      if (data) setLinks(data)
    } catch (error) {
      toast.error('Failed to load social media links')
    } finally {
      setLoading(false)
    }
  }

  const addLink = async () => {
    if (!newLink.platform || !newLink.url) {
      toast.error('Platform and URL are required')
      return
    }

    try {
      const { error } = await supabase
        .from('social_media_links')
        .insert({
          ...newLink,
          display_order: links.length
        })

      if (error) throw error
      toast.success('Social media link added')
      setNewLink({ platform: '', url: '', username: '', is_active: true, display_order: 0 })
      fetchLinks()
    } catch (error) {
      toast.error('Failed to add link')
    }
  }

  const updateLink = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('social_media_links')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Link updated')
      fetchLinks()
    } catch (error) {
      toast.error('Failed to update link')
    }
  }

  const deleteLink = async (id: string) => {
    try {
      const { error } = await supabase
        .from('social_media_links')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Link deleted')
      fetchLinks()
    } catch (error) {
      toast.error('Failed to delete link')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Social Media Links</h2>
          <p className="text-smile-charcoal/60">Manage social media links displayed on the website</p>
        </div>
        <Button onClick={fetchLinks} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Link */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Social Media Link</CardTitle>
          <CardDescription>Add a new social media platform link</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Platform</Label>
              <select
                value={newLink.platform}
                onChange={(e) => setNewLink({ ...newLink, platform: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select platform</option>
                <option value="facebook">Facebook</option>
                <option value="twitter">X (Twitter)</option>
                <option value="instagram">Instagram</option>
                <option value="linkedin">LinkedIn</option>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
                <option value="email">Email</option>
              </select>
            </div>
            <div>
              <Label>URL</Label>
              <Input
                value={newLink.url}
                onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                placeholder="https://... or mailto:..."
              />
            </div>
            <div>
              <Label>Username (optional)</Label>
              <Input
                value={newLink.username}
                onChange={(e) => setNewLink({ ...newLink, username: e.target.value })}
                placeholder="@username"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addLink} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Link
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Links */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Links</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Platform</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.map((link) => (
                <TableRow key={link.id}>
                  <TableCell>
                    <Input
                      value={link.platform}
                      onChange={(e) => updateLink(link.id, { platform: e.target.value })}
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={link.url}
                      onChange={(e) => updateLink(link.id, { url: e.target.value })}
                      className="w-64"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={link.username || ''}
                      onChange={(e) => updateLink(link.id, { username: e.target.value })}
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={link.is_active}
                      onCheckedChange={(checked) => updateLink(link.id, { is_active: checked })}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={link.display_order}
                      onChange={(e) => updateLink(link.id, { display_order: parseInt(e.target.value) })}
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteLink(link.id)}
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
