'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Save, RefreshCw, Upload, X } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function LandingPageSettings() {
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
        console.log('All sections loaded:', sectionsMap)
      } else {
        console.log('No sections found in database')
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const saveSection = async (section: string, content: any) => {
    setSaving(true)
    try {
      // Check if section exists
      const { data: existing } = await supabase
        .from('landing_page_settings')
        .select('id')
        .eq('section', section)
        .single()

      let error
      if (existing) {
        // Update existing
        const result = await supabase
          .from('landing_page_settings')
          .update({ content })
          .eq('section', section)
        error = result.error
      } else {
        // Insert new
        const result = await supabase
          .from('landing_page_settings')
          .insert({ section, content })
        error = result.error
      }

      if (error) throw error
      toast.success('Settings saved successfully')
      await fetchAllSections() // Refresh to get latest data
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
          <h2 className="text-2xl font-bold">Landing Page Settings</h2>
          <p className="text-smile-charcoal/60">Customize all website sections</p>
        </div>
        <Button onClick={fetchAllSections} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="header" className="w-full">
        <TabsList className="grid w-full grid-cols-7 lg:grid-cols-9">
          <TabsTrigger value="header">Header</TabsTrigger>
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="who-we-are">Who We Are</TabsTrigger>
          <TabsTrigger value="impact">Impact</TabsTrigger>
          <TabsTrigger value="mission-vision">Mission</TabsTrigger>
          <TabsTrigger value="thematic">Thematic</TabsTrigger>
          <TabsTrigger value="get-involved">Get Involved</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
        </TabsList>

        <TabsContent value="header">
          <Card>
            <CardHeader>
              <CardTitle>Header Settings</CardTitle>
              <CardDescription>Customize website header and navigation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SectionEditor
                section="header"
                content={sections.header || {}}
                onSave={saveSection}
                fields={[
                  { key: 'top_bar.phone', label: 'Phone', type: 'text' },
                  { key: 'top_bar.email', label: 'Email', type: 'text' },
                  { key: 'top_bar.show_top_bar', label: 'Show Top Bar', type: 'switch' },
                  { key: 'logo.text', label: 'Logo Text', type: 'text' },
                  { key: 'logo.subtitle', label: 'Logo Subtitle', type: 'text' },
                ]}
              />
              <div className="pt-4 border-t">
                <Label>Logo Image</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      try {
                        const url = await uploadImage(file)
                        const updatedHeader = { ...sections.header, logo: { ...sections.header.logo, image_url: url } }
                        setSections(prev => ({
                          ...prev,
                          header: updatedHeader
                        }))
                        // Auto-save to database
                        await saveSection('header', updatedHeader)
                        toast.success('Logo uploaded and saved successfully')
                      } catch (error) {
                        toast.error('Failed to upload logo')
                      }
                    }
                  }}
                  className="mt-2"
                />
                {sections.header?.logo?.image_url && (
                  <div className="mt-4 relative group inline-block">
                    <img src={sections.header.logo.image_url} alt="Logo" className="h-20 w-auto object-contain" />
                    <div className="absolute top-0 right-0 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={async () => {
                          try {
                            const fileInput = document.createElement('input')
                            fileInput.type = 'file'
                            fileInput.accept = 'image/*'
                            fileInput.onchange = async (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0]
                              if (file) {
                                await deleteImage(sections.header.logo.image_url)
                                const newUrl = await uploadImage(file)
                                const updatedHeader = { ...sections.header, logo: { ...sections.header.logo, image_url: newUrl } }
                                setSections(prev => ({ ...prev, header: updatedHeader }))
                                await saveSection('header', updatedHeader)
                                toast.success('Logo replaced successfully')
                              }
                            }
                            fileInput.click()
                          } catch (error) {
                            toast.error('Failed to replace logo')
                          }
                        }}
                        className="bg-smile-green text-white p-1 rounded-full hover:bg-smile-green/80"
                        title="Replace"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await deleteImage(sections.header.logo.image_url)
                            const updatedHeader = { ...sections.header, logo: { ...sections.header.logo, image_url: '' } }
                            setSections(prev => ({ ...prev, header: updatedHeader }))
                            await saveSection('header', updatedHeader)
                            toast.success('Logo deleted successfully')
                          } catch (error) {
                            toast.error('Failed to delete logo')
                          }
                        }}
                        className="bg-red-500 text-white p-1 rounded-full hover:bg-red-500/80"
                        title="Delete"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
                <p className="text-sm text-smile-charcoal/60 mt-1">Upload logo image. Saved to Supabase Storage and auto-saved to database.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section</CardTitle>
              <CardDescription>Customize hero banner with carousel images</CardDescription>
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
              <div className="pt-4 border-t">
                <Label>Background Images (Upload images for carousel)</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files)
                    if (files.length > 0) {
                      try {
                        const uploadPromises = files.map(file => uploadImage(file))
                        const urls = await Promise.all(uploadPromises)
                        const updatedHero = { ...sections.hero, background_images: [...(sections.hero?.background_images || []), ...urls] }
                        setSections(prev => ({
                          ...prev,
                          hero: updatedHero
                        }))
                        // Auto-save to database
                        await saveSection('hero', updatedHero)
                        toast.success('Images uploaded and saved successfully')
                      } catch (error) {
                        toast.error('Failed to upload images')
                      }
                    }
                  }}
                  className="mt-2"
                />
                <p className="text-sm text-smile-charcoal/60 mt-1">Upload 1-4 images for auto-scrolling carousel. Images are saved to Supabase Storage and auto-saved to database.</p>

                {/* Image Previews with Numbering and Delete */}
                {sections.hero?.background_images && sections.hero.background_images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {sections.hero.background_images.map((url: string, index: number) => (
                      <div key={index} className="relative group">
                        <div className="absolute top-2 left-2 bg-smile-purple text-white text-xs px-2 py-1 rounded-full z-10">
                          #{index + 1}
                        </div>
                        <img
                          src={url}
                          alt={`Hero Image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={async () => {
                              try {
                                const fileInput = document.createElement('input')
                                fileInput.type = 'file'
                                fileInput.accept = 'image/*'
                                fileInput.onchange = async (e) => {
                                  const file = (e.target as HTMLInputElement).files?.[0]
                                  if (file) {
                                    // Delete old image from storage
                                    await deleteImage(url)
                                    // Upload new image
                                    const newUrl = await uploadImage(file)
                                    const updatedImages = [...sections.hero.background_images]
                                    updatedImages[index] = newUrl
                                    const updatedHero = { ...sections.hero, background_images: updatedImages }
                                    setSections(prev => ({ ...prev, hero: updatedHero }))
                                    await saveSection('hero', updatedHero)
                                    toast.success('Image replaced successfully')
                                  }
                                }
                                fileInput.click()
                              } catch (error) {
                                toast.error('Failed to replace image')
                              }
                            }}
                            className="bg-smile-green text-white p-1 rounded-full hover:bg-smile-green/80"
                            title="Replace"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                // Delete from Supabase Storage
                                await deleteImage(url)
                                // Remove from database
                                const updatedImages = sections.hero.background_images.filter((_: string, i: number) => i !== index)
                                const updatedHero = { ...sections.hero, background_images: updatedImages }
                                setSections(prev => ({ ...prev, hero: updatedHero }))
                                await saveSection('hero', updatedHero)
                                toast.success('Image deleted successfully')
                              } catch (error) {
                                toast.error('Failed to delete image')
                              }
                            }}
                            className="bg-red-500 text-white p-1 rounded-full hover:bg-red-500/80"
                            title="Delete"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="who-we-are">
          <Card>
            <CardHeader>
              <CardTitle>Who We Are</CardTitle>
              <CardDescription>Customize introduction section</CardDescription>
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
              <div className="pt-4 border-t">
                <Label>Carousel Images (Upload images for carousel)</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files)
                    if (files.length > 0) {
                      try {
                        const uploadPromises = files.map(file => uploadImage(file))
                        const urls = await Promise.all(uploadPromises)
                        const updatedWhoWeAre = { ...sections.who_we_are, images: [...(sections.who_we_are?.images || []), ...urls] }
                        setSections(prev => ({
                          ...prev,
                          who_we_are: updatedWhoWeAre
                        }))
                        // Auto-save to database
                        await saveSection('who_we_are', updatedWhoWeAre)
                        toast.success('Images uploaded and saved successfully')
                      } catch (error) {
                        toast.error('Failed to upload images')
                      }
                    }
                  }}
                  className="mt-2"
                />
                <p className="text-sm text-smile-charcoal/60 mt-1">Upload 1-4 images for auto-scrolling carousel on right side. Images are saved to Supabase Storage and auto-saved to database.</p>

                {/* Image Previews with Numbering and Delete */}
                {sections.who_we_are?.images && sections.who_we_are.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {sections.who_we_are.images.map((url: string, index: number) => (
                      <div key={index} className="relative group">
                        <div className="absolute top-2 left-2 bg-smile-purple text-white text-xs px-2 py-1 rounded-full z-10">
                          #{index + 1}
                        </div>
                        <img
                          src={url}
                          alt={`Who We Are Image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={async () => {
                              try {
                                const fileInput = document.createElement('input')
                                fileInput.type = 'file'
                                fileInput.accept = 'image/*'
                                fileInput.onchange = async (e) => {
                                  const file = (e.target as HTMLInputElement).files?.[0]
                                  if (file) {
                                    await deleteImage(url)
                                    const newUrl = await uploadImage(file)
                                    const updatedImages = [...sections.who_we_are.images]
                                    updatedImages[index] = newUrl
                                    const updatedWhoWeAre = { ...sections.who_we_are, images: updatedImages }
                                    setSections(prev => ({ ...prev, who_we_are: updatedWhoWeAre }))
                                    await saveSection('who_we_are', updatedWhoWeAre)
                                    toast.success('Image replaced successfully')
                                  }
                                }
                                fileInput.click()
                              } catch (error) {
                                toast.error('Failed to replace image')
                              }
                            }}
                            className="bg-smile-green text-white p-1 rounded-full hover:bg-smile-green/80"
                            title="Replace"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                await deleteImage(url)
                                const updatedImages = sections.who_we_are.images.filter((_: string, i: number) => i !== index)
                                const updatedWhoWeAre = { ...sections.who_we_are, images: updatedImages }
                                setSections(prev => ({ ...prev, who_we_are: updatedWhoWeAre }))
                                await saveSection('who_we_are', updatedWhoWeAre)
                                toast.success('Image deleted successfully')
                              } catch (error) {
                                toast.error('Failed to delete image')
                              }
                            }}
                            className="bg-red-500 text-white p-1 rounded-full hover:bg-red-500/80"
                            title="Delete"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impact">
          <Card>
            <CardHeader>
              <CardTitle>Impact Statistics</CardTitle>
              <CardDescription>Manage impact statistics displayed on the website</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <SectionEditor
                section="impact"
                content={sections.impact || {}}
                onSave={saveSection}
                fields={[
                  { key: 'schools_visited', label: 'Schools Visited', type: 'text' },
                  { key: 'students_reached', label: 'Students Reached', type: 'text' },
                  { key: 'volunteers_engaged', label: 'Volunteers Engaged', type: 'text' },
                  { key: 'counties_reached', label: 'Counties Reached', type: 'text' },
                  { key: 'visible', label: 'Show Section', type: 'switch' },
                ]}
              />
              <p className="text-sm text-smile-charcoal/60 mt-2">These statistics will be displayed in the "Our Growing Impact" section with colored cards. Super Admin can update these values anytime.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mission-vision">
          <Card>
            <CardHeader>
              <CardTitle>Mission & Vision</CardTitle>
              <CardDescription>Customize mission, vision and values</CardDescription>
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
              <div className="pt-4 border-t">
                <Label>Carousel Images (Upload images for carousel)</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files)
                    if (files.length > 0) {
                      try {
                        console.log('Uploading Mission & Vision images:', files.length)
                        const uploadPromises = files.map(file => uploadImage(file))
                        const urls = await Promise.all(uploadPromises)
                        console.log('Uploaded URLs:', urls)
                        const currentImages = sections.mission_vision?.images || []
                        const updatedMissionVision = { ...(sections.mission_vision || {}), images: [...currentImages, ...urls] }
                        console.log('Saving to database:', updatedMissionVision)
                        setSections(prev => ({
                          ...prev,
                          mission_vision: updatedMissionVision
                        }))
                        // Auto-save to database
                        await saveSection('mission_vision', updatedMissionVision)
                        toast.success('Images uploaded and saved successfully')
                      } catch (error) {
                        console.error('Upload error:', error)
                        toast.error('Failed to upload images')
                      }
                    }
                  }}
                  className="mt-2"
                />
                <p className="text-sm text-smile-charcoal/60 mt-1">Upload 1-2 images for auto-scrolling carousel on right side. Images are saved to Supabase Storage and auto-saved to database.</p>

                {/* Image Previews with Numbering and Delete */}
                {sections.mission_vision?.images && sections.mission_vision.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {sections.mission_vision.images.map((url: string, index: number) => (
                      <div key={index} className="relative group">
                        <div className="absolute top-2 left-2 bg-smile-purple text-white text-xs px-2 py-1 rounded-full z-10">
                          #{index + 1}
                        </div>
                        <img
                          src={url}
                          alt={`Mission & Vision Image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={async () => {
                              try {
                                const fileInput = document.createElement('input')
                                fileInput.type = 'file'
                                fileInput.accept = 'image/*'
                                fileInput.onchange = async (e) => {
                                  const file = (e.target as HTMLInputElement).files?.[0]
                                  if (file) {
                                    await deleteImage(url)
                                    const newUrl = await uploadImage(file)
                                    const updatedImages = [...sections.mission_vision.images]
                                    updatedImages[index] = newUrl
                                    const updatedMissionVision = { ...sections.mission_vision, images: updatedImages }
                                    setSections(prev => ({ ...prev, mission_vision: updatedMissionVision }))
                                    await saveSection('mission_vision', updatedMissionVision)
                                    toast.success('Image replaced successfully')
                                  }
                                }
                                fileInput.click()
                              } catch (error) {
                                toast.error('Failed to replace image')
                              }
                            }}
                            className="bg-smile-green text-white p-1 rounded-full hover:bg-smile-green/80"
                            title="Replace"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                await deleteImage(url)
                                const updatedImages = sections.mission_vision.images.filter((_: string, i: number) => i !== index)
                                const updatedMissionVision = { ...sections.mission_vision, images: updatedImages }
                                setSections(prev => ({ ...prev, mission_vision: updatedMissionVision }))
                                await saveSection('mission_vision', updatedMissionVision)
                                toast.success('Image deleted successfully')
                              } catch (error) {
                                toast.error('Failed to delete image')
                              }
                            }}
                            className="bg-red-500 text-white p-1 rounded-full hover:bg-red-500/80"
                            title="Delete"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="thematic">
          <Card>
            <CardHeader>
              <CardTitle>Thematic Areas</CardTitle>
              <CardDescription>Customize thematic areas section (individual images are managed in Thematic Areas page)</CardDescription>
            </CardHeader>
            <CardContent>
              <SectionEditor
                section="thematic_areas"
                content={sections.thematic_areas || {}}
                onSave={saveSection}
                fields={[
                  { key: 'headline', label: 'Headline', type: 'text' },
                  { key: 'subheadline', label: 'Subheadline', type: 'text' },
                  { key: 'cta_label', label: 'CTA Label', type: 'text' },
                  { key: 'visible', label: 'Show Section', type: 'switch' },
                ]}
              />
              <div className="mt-6 p-4 bg-smile-lavender rounded-lg border border-smile-purple/20">
                <p className="text-smile-charcoal text-sm">
                  <strong>Individual Thematic Area Images:</strong> Go to <Link href="/smile-dashboard/super-admin/thematic-areas" className="text-smile-purple hover:underline font-semibold">Thematic Areas</Link> to upload and manage images for each of the 9 thematic areas (Budget Advocacy, Environmental Conservation, SRHR, etc.). Each area has its own image upload button.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="get-involved">
          <Card>
            <CardHeader>
              <CardTitle>Get Involved</CardTitle>
              <CardDescription>Customize get involved section</CardDescription>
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

        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Footer</CardTitle>
              <CardDescription>Customize website footer</CardDescription>
            </CardHeader>
            <CardContent>
              <SectionEditor
                section="footer"
                content={sections.footer || {}}
                onSave={saveSection}
                fields={[
                  { key: 'brand.name', label: 'Brand Name', type: 'text' },
                  { key: 'brand.subtitle', label: 'Brand Subtitle', type: 'text' },
                  { key: 'brand.tagline', label: 'Tagline', type: 'text' },
                  { key: 'brand.description', label: 'Description', type: 'textarea' },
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
            <Switch
              checked={getFieldValue(field.key)}
              onCheckedChange={(checked) => updateField(field.key, checked)}
              className="mt-2"
            />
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
