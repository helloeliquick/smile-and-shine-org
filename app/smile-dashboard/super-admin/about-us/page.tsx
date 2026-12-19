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

export default function AboutUs() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [aboutContent, setAboutContent] = useState({
    headline: '',
    history: '',
    mission: '',
    vision: '',
    values: '',
    story: ''
  })

  useEffect(() => {
    fetchAboutContent()
  }, [])

  const fetchAboutContent = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('landing_page_settings')
        .select('content')
        .eq('section', 'about_us')
        .single()

      if (data?.content) {
        setAboutContent(data.content)
      }
    } catch (error) {
      console.error('Error fetching about content:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveAboutContent = async () => {
    setSaving(true)
    try {
      const { data: existing } = await supabase
        .from('landing_page_settings')
        .select('id')
        .eq('section', 'about_us')
        .single()

      let error
      if (existing) {
        const result = await supabase
          .from('landing_page_settings')
          .update({ content: aboutContent })
          .eq('section', 'about_us')
        error = result.error
      } else {
        const result = await supabase
          .from('landing_page_settings')
          .insert({ section: 'about_us', content: aboutContent })
        error = result.error
      }

      if (error) throw error
      toast.success('About Us content saved successfully')
    } catch (error) {
      toast.error('Failed to save content')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">About Us</h2>
          <p className="text-smile-charcoal/60">Manage About Us page content</p>
        </div>
        <Button onClick={fetchAboutContent} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>About Us Content</CardTitle>
          <CardDescription>Edit organization information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Headline</Label>
            <Input
              value={aboutContent.headline}
              onChange={(e) => setAboutContent({ ...aboutContent, headline: e.target.value })}
              placeholder="e.g., Empowering Communities Since 2020"
            />
          </div>
          <div>
            <Label>Our History</Label>
            <Textarea
              value={aboutContent.history}
              onChange={(e) => setAboutContent({ ...aboutContent, history: e.target.value })}
              rows={4}
              placeholder="Organization history..."
            />
          </div>
          <div>
            <Label>Our Mission</Label>
            <Textarea
              value={aboutContent.mission}
              onChange={(e) => setAboutContent({ ...aboutContent, mission: e.target.value })}
              rows={3}
              placeholder="Mission statement..."
            />
          </div>
          <div>
            <Label>Our Vision</Label>
            <Textarea
              value={aboutContent.vision}
              onChange={(e) => setAboutContent({ ...aboutContent, vision: e.target.value })}
              rows={3}
              placeholder="Vision statement..."
            />
          </div>
          <div>
            <Label>Our Values</Label>
            <Textarea
              value={aboutContent.values}
              onChange={(e) => setAboutContent({ ...aboutContent, values: e.target.value })}
              rows={3}
              placeholder="Core values..."
            />
          </div>
          <div>
            <Label>Our Story</Label>
            <Textarea
              value={aboutContent.story}
              onChange={(e) => setAboutContent({ ...aboutContent, story: e.target.value })}
              rows={5}
              placeholder="Full story of the organization..."
            />
          </div>
          <Button onClick={saveAboutContent} disabled={saving} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
