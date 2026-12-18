'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw, Upload } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function NewsManagementPage() {
  const [loading, setLoading] = useState(true)
  const [news, setNews] = useState<any[]>([])
  const [newNews, setNewNews] = useState({
    title: '',
    content: '',
    category: '',
    image_url: ''
  })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    setLoading(true)
    try {
      const { data } = await supabase.from('news').select('*').order('published_date', { ascending: false })
      if (data) setNews(data)
    } catch (error) {
      toast.error('Failed to load news')
    } finally {
      setLoading(false)
    }
  }

  const addNews = async () => {
    try {
      const { error } = await supabase.from('news').insert({
        ...newNews,
        published_date: new Date().toISOString()
      })
      if (error) throw error
      toast.success('News added')
      setNewNews({ title: '', content: '', category: '', image_url: '' })
      fetchNews()
    } catch (error) {
      toast.error('Failed to add news')
    }
  }

  const deleteNews = async (id: string) => {
    try {
      await supabase.from('news').delete().eq('id', id)
      toast.success('News deleted')
      fetchNews()
    } catch (error) {
      toast.error('Failed to delete news')
    }
  }

  const handleImageUpload = async (file: File) => {
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setNewNews({ ...newNews, image_url: url })
      toast.success('Image uploaded')
    } catch (error) {
      toast.error('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">News Management</h2>
          <p className="text-smile-charcoal/60">Manage news and updates</p>
        </div>
        <Button onClick={fetchNews} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add News</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={newNews.title} onChange={(e) => setNewNews({ ...newNews, title: e.target.value })} />
            </div>
            <div>
              <Label>Category</Label>
              <Input value={newNews.category} onChange={(e) => setNewNews({ ...newNews, category: e.target.value })} placeholder="e.g., Press Release, Event, Update" />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea value={newNews.content} onChange={(e) => setNewNews({ ...newNews, content: e.target.value })} rows={4} />
            </div>
            <div>
              <Label>Image</Label>
              <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])} disabled={uploading} />
            </div>
            <Button onClick={addNews} disabled={uploading}>
              <Plus className="w-4 h-4 mr-2" />
              Add News
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing News</CardTitle>
        </CardHeader>
        <CardContent>
          {news.length === 0 ? (
            <p className="text-smile-charcoal/60">No news yet</p>
          ) : (
            news.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border-b">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-smile-charcoal/60">{item.category} • {new Date(item.published_date).toLocaleDateString()}</p>
                </div>
                <Button onClick={() => deleteNews(item.id)} variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
