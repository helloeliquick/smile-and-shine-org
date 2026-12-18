'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Save, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function ContentManagementPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pages, setPages] = useState({
    'terms-of-service': '',
    'safeguarding-policy': '',
    'child-protection-policy': ''
  })

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('content_pages')
        .select('*')

      if (data) {
        const contentMap: any = {}
        data.forEach((page: any) => {
          contentMap[page.slug] = page.content || ''
        })
        setPages({
          'terms-of-service': contentMap['terms-of-service'] || '',
          'safeguarding-policy': contentMap['safeguarding-policy'] || '',
          'child-protection-policy': contentMap['child-protection-policy'] || ''
        })
      }
    } catch (error) {
      console.error('Error fetching content:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveContent = async (slug: string, content: string) => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('content_pages')
        .upsert({
          slug,
          title: slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          content,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
      toast.success('Content saved successfully')
    } catch (error) {
      toast.error('Failed to save content')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Content Management</h2>
          <p className="text-smile-charcoal/60">Manage policy pages content</p>
        </div>
        <Button onClick={fetchContent} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Terms of Service</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={pages['terms-of-service']}
            onChange={(e) => setPages({ ...pages, 'terms-of-service': e.target.value })}
            rows={10}
            placeholder="Enter Terms of Service content..."
          />
          <Button
            onClick={() => saveContent('terms-of-service', pages['terms-of-service'])}
            disabled={saving}
            className="mt-4"
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Safeguarding Policy</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={pages['safeguarding-policy']}
            onChange={(e) => setPages({ ...pages, 'safeguarding-policy': e.target.value })}
            rows={10}
            placeholder="Enter Safeguarding Policy content..."
          />
          <Button
            onClick={() => saveContent('safeguarding-policy', pages['safeguarding-policy'])}
            disabled={saving}
            className="mt-4"
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Child Protection Policy</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={pages['child-protection-policy']}
            onChange={(e) => setPages({ ...pages, 'child-protection-policy': e.target.value })}
            rows={10}
            placeholder="Enter Child Protection Policy content..."
          />
          <Button
            onClick={() => saveContent('child-protection-policy', pages['child-protection-policy'])}
            disabled={saving}
            className="mt-4"
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
