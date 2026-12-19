'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Save, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function HomepageContent() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [sections, setSections] = useState<any>({})

  useEffect(() => {
    fetchAllSections()
  }, [])

  const fetchAllSections = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('landing_page_settings')
        .select('*')
        .order('section')

      if (data) {
        const sectionsMap: any = {}
        data.forEach((item: any) => {
          sectionsMap[item.section] = item.content
        })
        setSections(sectionsMap)
      }
    } catch (error) {
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const saveSection = async (section: string, content: any) => {
    setSaving(true)
    try {
      const { data: existing } = await supabase
        .from('landing_page_settings')
        .select('id')
        .eq('section', section)
        .single()

      let error
      if (existing) {
        const result = await supabase
          .from('landing_page_settings')
          .update({ content })
          .eq('section', section)
        error = result.error
      } else {
        const result = await supabase
          .from('landing_page_settings')
          .insert({ section, content })
        error = result.error
      }

      if (error) throw error
      toast.success('Settings saved successfully')
      await fetchAllSections()
    } catch (error) {
      console.error('Failed to save settings:', error)
      toast.error('Failed to save settings')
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
          <h2 className="text-2xl font-bold">Homepage Content</h2>
          <p className="text-smile-charcoal/60">Manage homepage sections content</p>
        </div>
        <Button onClick={fetchAllSections} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="hero" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="who-we-are">Who We Are</TabsTrigger>
          <TabsTrigger value="mission-vision">Mission & Vision</TabsTrigger>
          <TabsTrigger value="get-involved">Get Involved</TabsTrigger>
        </TabsList>

        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section Content</CardTitle>
              <CardDescription>Edit hero banner text and CTAs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SectionEditor
                section="hero"
                content={sections.hero || {}}
                onSave={saveSection}
                fields={[
                  { key: 'badge.text', label: 'Badge Text', type: 'text' },
                  { key: 'badge.visible', label: 'Show Badge', type: 'switch' },
                  { key: 'headline', label: 'Headline', type: 'textarea' },
                  { key: 'subheadline', label: 'Subheadline', type: 'textarea' },
                  { key: 'primary_cta.label', label: 'Primary CTA Label', type: 'text' },
                  { key: 'primary_cta.link', label: 'Primary CTA Link', type: 'text' },
                  { key: 'primary_cta.visible', label: 'Show Primary CTA', type: 'switch' },
                  { key: 'secondary_cta.label', label: 'Secondary CTA Label', type: 'text' },
                  { key: 'secondary_cta.link', label: 'Secondary CTA Link', type: 'text' },
                  { key: 'secondary_cta.visible', label: 'Show Secondary CTA', type: 'switch' },
                  { key: 'tagline', label: 'Tagline', type: 'text' },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="who-we-are">
          <Card>
            <CardHeader>
              <CardTitle>Who We Are Content</CardTitle>
              <CardDescription>Edit introduction section</CardDescription>
            </CardHeader>
            <CardContent>
              <SectionEditor
                section="who_we_are"
                content={sections.who_we_are || {}}
                onSave={saveSection}
                fields={[
                  { key: 'headline', label: 'Headline', type: 'textarea' },
                  { key: 'description', label: 'Description', type: 'textarea' },
                  { key: 'visible', label: 'Show Section', type: 'switch' },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mission-vision">
          <Card>
            <CardHeader>
              <CardTitle>Mission & Vision Content</CardTitle>
              <CardDescription>Edit mission, vision and values</CardDescription>
            </CardHeader>
            <CardContent>
              <SectionEditor
                section="mission_vision"
                content={sections.mission_vision || {}}
                onSave={saveSection}
                fields={[
                  { key: 'mission', label: 'Mission', type: 'textarea' },
                  { key: 'vision', label: 'Vision', type: 'textarea' },
                  { key: 'visible', label: 'Show Section', type: 'switch' },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="get-involved">
          <Card>
            <CardHeader>
              <CardTitle>Get Involved Content</CardTitle>
              <CardDescription>Edit get involved section</CardDescription>
            </CardHeader>
            <CardContent>
              <SectionEditor
                section="get_involved"
                content={sections.get_involved || {}}
                onSave={saveSection}
                fields={[
                  { key: 'headline', label: 'Headline', type: 'text' },
                  { key: 'subheadline', label: 'Subheadline', type: 'text' },
                  { key: 'cta_headline', label: 'CTA Headline', type: 'text' },
                  { key: 'cta_description', label: 'CTA Description', type: 'textarea' },
                  { key: 'primary_cta.label', label: 'Primary CTA Label', type: 'text' },
                  { key: 'primary_cta.link', label: 'Primary CTA Link', type: 'text' },
                  { key: 'secondary_cta.label', label: 'Secondary CTA Label', type: 'text' },
                  { key: 'secondary_cta.link', label: 'Secondary CTA Link', type: 'text' },
                  { key: 'visible', label: 'Show Section', type: 'switch' },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SectionEditor({ section, content, onSave, fields }: any) {
  const [localContent, setLocalContent] = useState(content)

  const updateField = (key: string, value: any) => {
    const keys = key.split('.')
    setLocalContent((prev: any) => {
      const updated = { ...prev }
      let current = updated
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {}
        current = current[keys[i]]
      }
      current[keys[keys.length - 1]] = value
      return updated
    })
  }

  const getFieldValue = (key: string) => {
    const keys = key.split('.')
    let current = localContent
    for (const k of keys) {
      if (!current) return ''
      current = current[k]
    }
    return current || ''
  }

  const handleSave = () => {
    onSave(section, localContent)
  }

  return (
    <div className="space-y-4">
      {fields.map((field: any) => (
        <div key={field.key}>
          <Label>{field.label}</Label>
          {field.type === 'switch' ? (
            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                checked={getFieldValue(field.key)}
                onChange={(e) => updateField(field.key, e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">{getFieldValue(field.key) ? 'Yes' : 'No'}</span>
            </div>
          ) : field.type === 'textarea' ? (
            <Textarea
              value={getFieldValue(field.key)}
              onChange={(e) => updateField(field.key, e.target.value)}
              className="mt-2"
              rows={3}
            />
          ) : (
            <Input
              value={getFieldValue(field.key)}
              onChange={(e) => updateField(field.key, e.target.value)}
              className="mt-2"
            />
          )}
        </div>
      ))}
      <Button onClick={handleSave} className="w-full">
        <Save className="w-4 h-4 mr-2" />
        Save Changes
      </Button>
    </div>
  )
}
