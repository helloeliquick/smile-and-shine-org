'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Save, Upload, X, FileText } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Constitution() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [constitution, setConstitution] = useState({
    title: 'Constitution',
    content: '',
    pdf_url: ''
  })

  useEffect(() => {
    fetchConstitution()
  }, [])

  const fetchConstitution = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('constitution')
        .select('*')
        .single()

      if (data) {
        setConstitution({
          title: data.title,
          content: data.content || '',
          pdf_url: data.pdf_url || ''
        })
      }
    } catch (error) {
      console.error('Error fetching constitution:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveConstitution = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('constitution')
        .update({
          title: constitution.title,
          content: constitution.content,
          pdf_url: constitution.pdf_url,
          last_updated_at: new Date().toISOString()
        })
        .eq('id', (await supabase.from('constitution').select('id').single()).data?.id)

      if (error) throw error
      toast.success('Constitution saved successfully')
    } catch (error) {
      toast.error('Failed to save constitution')
    } finally {
      setSaving(false)
    }
  }

  const handlePdfUpload = async (file: File) => {
    try {
      const url = await uploadImage(file)
      setConstitution({ ...constitution, pdf_url: url })
      toast.success('PDF uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload PDF')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Constitution</h2>
          <p className="text-smile-charcoal/60">Manage organization constitution</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Constitution Document</CardTitle>
          <CardDescription>Edit the organization's constitution or upload PDF version</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Title</Label>
            <Input
              value={constitution.title}
              onChange={(e) => setConstitution({ ...constitution, title: e.target.value })}
              className="mt-2"
            />
          </div>

          <div>
            <Label>Content (Text Version)</Label>
            <Textarea
              value={constitution.content}
              onChange={(e) => setConstitution({ ...constitution, content: e.target.value })}
              rows={20}
              className="mt-2"
              placeholder="Enter constitution content here..."
            />
          </div>

          <div>
            <Label>PDF Upload</Label>
            <div className="flex items-center gap-4 mt-2">
              <Input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handlePdfUpload(file)
                }}
              />
              {constitution.pdf_url && (
                <div className="flex items-center gap-2">
                  <a href={constitution.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    View PDF
                  </a>
                  <button
                    onClick={async () => {
                      await deleteImage(constitution.pdf_url)
                      setConstitution({ ...constitution, pdf_url: '' })
                      toast.success('PDF deleted')
                    }}
                    className="text-red-500 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <Button onClick={saveConstitution} disabled={saving} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Constitution'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
