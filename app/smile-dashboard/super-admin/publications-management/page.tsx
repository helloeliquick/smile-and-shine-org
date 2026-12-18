'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function PublicationsManagementPage() {
  const [loading, setLoading] = useState(true)
  const [publications, setPublications] = useState<any[]>([])
  const [newPub, setNewPub] = useState({
    title: '',
    description: '',
    file_url: ''
  })

  useEffect(() => {
    fetchPublications()
  }, [])

  const fetchPublications = async () => {
    setLoading(true)
    try {
      const { data } = await supabase.from('publications').select('*').order('published_date', { ascending: false })
      if (data) setPublications(data)
    } catch (error) {
      toast.error('Failed to load publications')
    } finally {
      setLoading(false)
    }
  }

  const addPublication = async () => {
    try {
      const { error } = await supabase.from('publications').insert({
        ...newPub,
        published_date: new Date().toISOString()
      })
      if (error) throw error
      toast.success('Publication added')
      setNewPub({ title: '', description: '', file_url: '' })
      fetchPublications()
    } catch (error) {
      toast.error('Failed to add publication')
    }
  }

  const deletePublication = async (id: string) => {
    try {
      await supabase.from('publications').delete().eq('id', id)
      toast.success('Publication deleted')
      fetchPublications()
    } catch (error) {
      toast.error('Failed to delete publication')
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Publications</h2>
          <p className="text-smile-charcoal/60">Manage publications</p>
        </div>
        <Button onClick={fetchPublications} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Publication</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={newPub.title} onChange={(e) => setNewPub({ ...newPub, title: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={newPub.description} onChange={(e) => setNewPub({ ...newPub, description: e.target.value })} rows={3} />
            </div>
            <Button onClick={addPublication}>
              <Plus className="w-4 h-4 mr-2" />
              Add Publication
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Publications</CardTitle>
        </CardHeader>
        <CardContent>
          {publications.length === 0 ? (
            <p className="text-smile-charcoal/60">No publications yet</p>
          ) : (
            publications.map((pub) => (
              <div key={pub.id} className="flex items-center justify-between p-4 border-b">
                <div>
                  <p className="font-semibold">{pub.title}</p>
                  <p className="text-sm text-smile-charcoal/60">{pub.description}</p>
                </div>
                <Button onClick={() => deletePublication(pub.id)} variant="destructive" size="sm">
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
