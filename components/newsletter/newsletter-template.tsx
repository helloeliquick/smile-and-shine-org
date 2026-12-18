'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Eye, Save, Send, Mail, Edit, Share2, Facebook, Twitter, Linkedin, Upload, X } from 'lucide-react'
import { toast } from 'sonner'

interface NewsletterContent {
  navigation: {
    home_url: string
    about_url: string
    contact_url: string
  }
  headline: string
  subheadline: string
  hero_section: {
    title: string
    description: string
    image_url: string
    cta_text: string
    cta_url: string
  }
  section_1: {
    title: string
    description: string
    image_url: string
    cta_text: string
    cta_url: string
  }
  section_2: {
    title: string
    description: string
    image_url: string
    cta_text: string
    cta_url: string
  }
  footer_message: string
  footer_description: string
}

// Helper functions
function generateSocialShareURL(platform: string, content: NewsletterContent): string {
  const baseUrl = 'https://www.eliquick.com'
  const previewUrl = `${baseUrl}/newsletter/preview?headline=${encodeURIComponent(content.headline)}&subheadline=${encodeURIComponent(content.subheadline)}&description=${encodeURIComponent(content.hero_section.description)}&image=${encodeURIComponent(content.hero_section.image_url)}`

  const text = `${content.headline} - ${content.subheadline}`
  const hashtags = 'Eliquick #Education #Kenya #Learning'

  switch (platform) {
    case 'twitter':
      return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(previewUrl)}&hashtags=${encodeURIComponent(hashtags)}`
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(previewUrl)}&quote=${encodeURIComponent(text)}`
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(previewUrl)}&title=${encodeURIComponent(content.headline)}&summary=${encodeURIComponent(content.subheadline)}`
    default:
      return previewUrl
  }
}

function generateNewsletterHTML(content: NewsletterContent, socialLinks: any): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${content.headline}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: white; margin: 0; padding: 0; background-color: #172554; }
        .container { max-width: 600px; margin: 0 auto; background-color: #172554; }
        .navigation { background-color: #172554; padding: 20px 30px; border-bottom: 1px solid #4F46E5; }
        .nav-link { color: #8ECAE6; text-decoration: none; margin: 0 15px; font-size: 14px; }
        .nav-right { float: right; color: #8ECAE6; font-size: 12px; }
        .hero { padding: 50px 30px; text-align: center; }
        .hero h1 { color: white; font-size: 36px; font-weight: bold; margin: 0 0 10px 0; }
        .hero h2 { color: #8ECAE6; font-size: 24px; margin: 0 0 30px 0; }
        .hero-content { display: flex; align-items: center; justify-content: center; gap: 30px; flex-wrap: wrap; }
        .hero-text { flex: 1; min-width: 250px; text-align: left; }
        .hero-text p { color: #cbd5e1; font-size: 16px; margin-bottom: 20px; }
        .hero-image { flex: 1; min-width: 250px; }
        .hero-image img { max-width: 100%; border-radius: 10px; border: 3px solid #4F46E5; }
        .cta-button { display: inline-block; background: #023047; color: white; padding: 15px 40px; text-decoration: none; border-radius: 30px; font-weight: bold; font-size: 16px; }
        .section { padding: 40px 30px; border-top: 1px solid #4F46E5; }
        .section h3 { color: #8ECAE6; font-size: 24px; margin: 0 0 20px 0; }
        .section-content { display: flex; align-items: center; gap: 30px; flex-wrap: wrap; }
        .section-text { flex: 1; min-width: 250px; }
        .section-text p { color: #cbd5e1; font-size: 15px; margin-bottom: 15px; }
        .section-image { flex: 1; min-width: 250px; }
        .section-image img { max-width: 100%; border-radius: 10px; border: 2px solid #4F46E5; }
        .accent-section { background: #023047; padding: 50px 30px; text-align: center; color: white; }
        .accent-section h3 { color: white; font-size: 28px; margin: 0 0 15px 0; }
        .accent-section p { color: #cbd5e1; font-size: 16px; margin-bottom: 25px; }
        .accent-button { display: inline-block; background: #8ECAE6; color: #023047; padding: 15px 40px; text-decoration: none; border-radius: 30px; font-weight: bold; font-size: 16px; }
        .footer { background-color: #172554; padding: 40px 30px; text-align: center; border-top: 1px solid #4F46E5; }
        .footer-logo { font-size: 24px; font-weight: bold; color: white; margin-bottom: 20px; }
        .footer p { color: #8ECAE6; margin: 10px 0; font-size: 14px; }
        .footer a { color: #8ECAE6; text-decoration: none; margin: 0 10px; }
        .social-links { margin: 20px 0; }
        .social-links a { color: #8ECAE6; text-decoration: none; margin: 0 15px; font-size: 18px; }
        @media (max-width: 600px) {
          .hero-content, .section-content { flex-direction: column; }
          .hero-text, .section-text { text-align: center; }
          .nav-link { display: block; margin: 10px 0; }
          .nav-right { float: none; display: block; margin-top: 10px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="navigation">
          <a href="${content.navigation.home_url}" class="nav-link">Home</a>
          <a href="${content.navigation.about_url}" class="nav-link">Updates</a>
          <a href="${content.navigation.home_url}" class="nav-link">Learning</a>
          <a href="${content.navigation.home_url}" class="nav-link">Schools</a>
          <a href="${content.navigation.home_url}" class="nav-link">Events</a>
          <a href="${content.navigation.contact_url}" class="nav-link">Support</a>
          <span class="nav-right">Newsletter | Oct 2026</span>
        </div>

        <div class="hero">
          <h1>${content.headline}</h1>
          <h2>${content.subheadline}</h2>
          <div class="hero-content">
            <div class="hero-text">
              <p>${content.hero_section.description}</p>
              <a href="${content.hero_section.cta_url}" class="cta-button">${content.hero_section.cta_text}</a>
            </div>
            ${content.hero_section.image_url ? `
            <div class="hero-image">
              <img src="${content.hero_section.image_url}" alt="Eliquick" />
            </div>
            ` : ''}
          </div>
        </div>

        <div class="section">
          <h3>${content.section_1.title}</h3>
          <div class="section-content">
            <div class="section-text">
              <p>${content.section_1.description}</p>
              <a href="${content.section_1.cta_url}" class="cta-button">${content.section_1.cta_text}</a>
            </div>
            ${content.section_1.image_url ? `
            <div class="section-image">
              <img src="${content.section_1.image_url}" alt="Section 1" />
            </div>
            ` : ''}
          </div>
        </div>

        <div class="section">
          <h3>${content.section_2.title}</h3>
          <div class="section-content">
            <div class="section-text">
              <p>${content.section_2.description}</p>
              <a href="${content.section_2.cta_url}" class="cta-button">${content.section_2.cta_text}</a>
            </div>
            ${content.section_2.image_url ? `
            <div class="section-image">
              <img src="${content.section_2.image_url}" alt="Section 2" />
            </div>
            ` : ''}
          </div>
        </div>

        <div class="accent-section">
          <h3>${content.footer_message}</h3>
          <p>${content.footer_description}</p>
          <a href="${content.hero_section.cta_url}" class="accent-button">VISIT ELIQUICK</a>
        </div>

        <div class="footer">
          <div class="footer-logo">ELIQUICK</div>
          <p>The Quick Elimu Access</p>
          <div class="social-links">
            ${socialLinks.facebook?.active && socialLinks.facebook.url ? `<a href="${socialLinks.facebook.url}" target="_blank">Facebook</a>` : ''}
            ${socialLinks.twitter?.active && socialLinks.twitter.url ? `<a href="${socialLinks.twitter.url}" target="_blank">X</a>` : ''}
            ${socialLinks.linkedin?.active && socialLinks.linkedin.url ? `<a href="${socialLinks.linkedin.url}" target="_blank">LinkedIn</a>` : ''}
            ${socialLinks.instagram?.active && socialLinks.instagram.url ? `<a href="${socialLinks.instagram.url}" target="_blank">Instagram</a>` : ''}
            ${socialLinks.youtube?.active && socialLinks.youtube.url ? `<a href="${socialLinks.youtube.url}" target="_blank">YouTube</a>` : ''}
          </div>
          <p><a href="#" style="color: #8ECAE6;">Unsubscribe</a> | <a href="#" style="color: #8ECAE6;">Privacy Policy</a> | <a href="${content.navigation.contact_url}" style="color: #8ECAE6;">Contact Us</a></p>
          <p>© 2026 Eliquick. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

interface NewsletterContent {
  navigation: {
    home_url: string
    about_url: string
    contact_url: string
  }
  headline: string
  subheadline: string
  hero_section: {
    title: string
    description: string
    image_url: string
    cta_text: string
    cta_url: string
  }
  section_1: {
    title: string
    description: string
    image_url: string
    cta_text: string
    cta_url: string
  }
  section_2: {
    title: string
    description: string
    image_url: string
    cta_text: string
    cta_url: string
  }
  footer_message: string
  footer_description: string
}

interface NewsletterTemplateProps {
  onSave?: (content: NewsletterContent) => void
  onPreview?: (content: NewsletterContent) => void
  onSend?: (content: NewsletterContent, recipientType: string, selectedRecipients?: any[]) => void
}

export function NewsletterTemplate({ onSave, onPreview, onSend }: NewsletterTemplateProps) {
  const [content, setContent] = useState<NewsletterContent>({
    navigation: {
      home_url: 'https://www.eliquick.com',
      about_url: 'https://www.eliquick.com/about',
      contact_url: 'https://www.eliquick.com/contact'
    },
    headline: 'The Quick Way to Smarter Learning',
    subheadline: 'Explore Our Educational Solutions',
    hero_section: {
      title: 'The Future of Education is Here',
      description: 'Eliquick provides comprehensive learning resources, examination preparation, and interactive classes for students across Kenya. From PP1 to Grade 12, we\'re transforming education.',
      image_url: '/images/teacher online.jfif',
      cta_text: 'EXPLORE ELIQUICK',
      cta_url: 'https://www.eliquick.com'
    },
    section_1: {
      title: 'Learning & Examination Hub',
      description: 'Access curriculum-based learning resources for PP1 to Grade 12. Prepare for national and professional examinations with our comprehensive study materials and practice tests.',
      image_url: '/images/students in class.jfif',
      cta_text: 'LEARN MORE',
      cta_url: 'https://www.eliquick.com'
    },
    section_2: {
      title: 'Eliquick Open Class',
      description: 'Join live interactive classes with expert teachers. Connect with learners across Kenya, ask questions in real-time, and master new topics through our Open Class platform.',
      image_url: '/images/college student.jfif',
      cta_text: 'JOIN A CLASS',
      cta_url: 'https://www.eliquick.com/open-classes'
    },
    footer_message: 'Together for Better Education',
    footer_description: 'We\'re committed to transforming education in Kenya through innovative technology and accessible learning resources.'
  })

  const [socialLinks, setSocialLinks] = useState<any>({})
  const [isEditing, setIsEditing] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showSendDialog, setShowSendDialog] = useState(false)
  const [recipientType, setRecipientType] = useState<'all' | 'selected'>('all')
  const [subscribers, setSubscribers] = useState<any[]>([])
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([])
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    const fetchSocialLinks = async () => {
      try {
        const response = await fetch('/api/footer?section=social')
        if (response.ok) {
          const data = await response.json()
          setSocialLinks(data.social || {})
        }
      } catch (error) {
        console.error('Error fetching social links:', error)
      }
    }
    fetchSocialLinks()
  }, [])

  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        const response = await fetch('/api/newsletter/subscribers')
        if (response.ok) {
          const data = await response.json()
          setSubscribers(data.filter((s: any) => s.is_active))
        }
      } catch (error) {
        console.error('Error fetching subscribers:', error)
      }
    }
    fetchSubscribers()
  }, [])

  const handleSave = () => {
    if (onSave) {
      onSave(content)
      toast.success('Newsletter saved successfully!')
    }
  }

  const handlePreview = () => {
    setShowPreview(true)
    if (onPreview) {
      onPreview(content)
    }
  }

  const handleSend = () => {
    setShowSendDialog(true)
  }

  const handleImageUpload = async (file: File, field: string) => {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'newsletter')

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setContent({ ...content, [field]: data.url })
        toast.success('Image uploaded successfully')
      } else {
        toast.error(data.error || 'Failed to upload image')
      }
    } catch (error) {
      toast.error('Failed to upload image')
      console.error(error)
    } finally {
      setUploading(false)
    }
  }

  const confirmSend = async () => {
    console.log('=== Starting campaign send ===')
    console.log('Recipient type:', recipientType)
    console.log('Selected recipients count:', selectedRecipients.length)
    console.log('Subscribers count:', subscribers.length)

    setIsSending(true)
    try {
      const payload = {
        template_type: 'newsletter',
        content,
        recipient_type: recipientType,
        selected_recipients: recipientType === 'selected' ? subscribers.filter(s => selectedRecipients.includes(s.id)) : undefined
      }
      console.log('Payload:', payload)

      const response = await fetch('/api/newsletter/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      console.log('Response status:', response.status)
      console.log('Response ok:', response.ok)

      if (response.ok) {
        const data = await response.json()
        console.log('Response data:', data)
        toast.success(`Campaign sent successfully! ${data.sent} emails delivered`)
        setShowSendDialog(false)
      } else {
        const errorData = await response.json()
        console.error('API Error:', errorData)
        toast.error(errorData.error || 'Failed to send campaign')
      }
    } catch (error) {
      console.error('Send campaign error:', error)
      toast.error(`Failed to send campaign: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-6">
      {!showPreview && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                A. Eliquick Newsletter Editor
              </CardTitle>
              <div className="flex gap-2">
                <Button onClick={() => setIsEditing(!isEditing)} variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  {isEditing ? 'Close Editor' : 'Edit Content'}
                </Button>
                <Button onClick={handlePreview} variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
                <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700">
                  <Send className="h-4 w-4 mr-2" />
                  Send Campaign
                </Button>
                <Button onClick={() => window.open(generateSocialShareURL('twitter', content), '_blank')} variant="outline">
                  <Twitter className="h-4 w-4 mr-2" />
                  Share to Twitter
                </Button>
                <Button onClick={() => window.open(generateSocialShareURL('facebook', content), '_blank')} variant="outline">
                  <Facebook className="h-4 w-4 mr-2" />
                  Share to Facebook
                </Button>
                <Button onClick={() => window.open(generateSocialShareURL('linkedin', content), '_blank')} variant="outline">
                  <Linkedin className="h-4 w-4 mr-2" />
                  Share to LinkedIn
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {isEditing && (
              <>
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Navigation Links</h3>
                  <div className="space-y-2">
                    <Input
                      value={content.navigation.home_url}
                      onChange={(e) => setContent({ ...content, navigation: { ...content.navigation, home_url: e.target.value } })}
                      placeholder="Home URL"
                    />
                    <Input
                      value={content.navigation.about_url}
                      onChange={(e) => setContent({ ...content, navigation: { ...content.navigation, about_url: e.target.value } })}
                      placeholder="About URL"
                    />
                    <Input
                      value={content.navigation.contact_url}
                      onChange={(e) => setContent({ ...content, navigation: { ...content.navigation, contact_url: e.target.value } })}
                      placeholder="Contact URL"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Headlines</h3>
                  <div className="space-y-2">
                    <Input
                      value={content.headline}
                      onChange={(e) => setContent({ ...content, headline: e.target.value })}
                      placeholder="Main Headline"
                    />
                    <Input
                      value={content.subheadline}
                      onChange={(e) => setContent({ ...content, subheadline: e.target.value })}
                      placeholder="Subheadline"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Hero Section</h3>
                  <div className="space-y-2">
                    <Input
                      value={content.hero_section.title}
                      onChange={(e) => setContent({ ...content, hero_section: { ...content.hero_section, title: e.target.value } })}
                      placeholder="Hero Title"
                    />
                    <Textarea
                      value={content.hero_section.description}
                      onChange={(e) => setContent({ ...content, hero_section: { ...content.hero_section, description: e.target.value } })}
                      placeholder="Hero Description"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Input
                        value={content.hero_section.image_url}
                        onChange={(e) => setContent({ ...content, hero_section: { ...content.hero_section, image_url: e.target.value } })}
                        placeholder="Hero Image URL (optional)"
                        className="flex-1"
                      />
                      <Button
                        onClick={() => {
                          const input = document.createElement('input')
                          input.type = 'file'
                          input.accept = 'image/*'
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0]
                            if (file) handleImageUpload(file, 'hero_section.image_url')
                          }
                          input.click()
                        }}
                        disabled={uploading}
                        size="sm"
                        variant="outline"
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      value={content.hero_section.cta_text}
                      onChange={(e) => setContent({ ...content, hero_section: { ...content.hero_section, cta_text: e.target.value } })}
                      placeholder="CTA Button Text"
                    />
                    <Input
                      value={content.hero_section.cta_url}
                      onChange={(e) => setContent({ ...content, hero_section: { ...content.hero_section, cta_url: e.target.value } })}
                      placeholder="CTA Button URL"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Section 1</h3>
                  <div className="space-y-2">
                    <Input
                      value={content.section_1.title}
                      onChange={(e) => setContent({ ...content, section_1: { ...content.section_1, title: e.target.value } })}
                      placeholder="Section Title"
                    />
                    <Textarea
                      value={content.section_1.description}
                      onChange={(e) => setContent({ ...content, section_1: { ...content.section_1, description: e.target.value } })}
                      placeholder="Section Description"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Input
                        value={content.section_1.image_url}
                        onChange={(e) => setContent({ ...content, section_1: { ...content.section_1, image_url: e.target.value } })}
                        placeholder="Section Image URL (optional)"
                        className="flex-1"
                      />
                      <Button
                        onClick={() => {
                          const input = document.createElement('input')
                          input.type = 'file'
                          input.accept = 'image/*'
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0]
                            if (file) handleImageUpload(file, 'section_1.image_url')
                          }
                          input.click()
                        }}
                        disabled={uploading}
                        size="sm"
                        variant="outline"
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      value={content.section_1.cta_text}
                      onChange={(e) => setContent({ ...content, section_1: { ...content.section_1, cta_text: e.target.value } })}
                      placeholder="CTA Button Text"
                    />
                    <Input
                      value={content.section_1.cta_url}
                      onChange={(e) => setContent({ ...content, section_1: { ...content.section_1, cta_url: e.target.value } })}
                      placeholder="CTA Button URL"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Section 2</h3>
                  <div className="space-y-2">
                    <Input
                      value={content.section_2.title}
                      onChange={(e) => setContent({ ...content, section_2: { ...content.section_2, title: e.target.value } })}
                      placeholder="Section Title"
                    />
                    <Textarea
                      value={content.section_2.description}
                      onChange={(e) => setContent({ ...content, section_2: { ...content.section_2, description: e.target.value } })}
                      placeholder="Section Description"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Input
                        value={content.section_2.image_url}
                        onChange={(e) => setContent({ ...content, section_2: { ...content.section_2, image_url: e.target.value } })}
                        placeholder="Section Image URL (optional)"
                        className="flex-1"
                      />
                      <Button
                        onClick={() => {
                          const input = document.createElement('input')
                          input.type = 'file'
                          input.accept = 'image/*'
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0]
                            if (file) handleImageUpload(file, 'section_2.image_url')
                          }
                          input.click()
                        }}
                        disabled={uploading}
                        size="sm"
                        variant="outline"
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      value={content.section_2.cta_text}
                      onChange={(e) => setContent({ ...content, section_2: { ...content.section_2, cta_text: e.target.value } })}
                      placeholder="CTA Button Text"
                    />
                    <Input
                      value={content.section_2.cta_url}
                      onChange={(e) => setContent({ ...content, section_2: { ...content.section_2, cta_url: e.target.value } })}
                      placeholder="CTA Button URL"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Footer</h3>
                  <div className="space-y-2">
                    <Input
                      value={content.footer_message}
                      onChange={(e) => setContent({ ...content, footer_message: e.target.value })}
                      placeholder="Footer Message"
                    />
                    <Textarea
                      value={content.footer_description}
                      onChange={(e) => setContent({ ...content, footer_description: e.target.value })}
                      placeholder="Footer Description"
                      rows={2}
                    />
                  </div>
                </div>
              </>
            )}

            {!isEditing && (
              <div className="text-center py-8 text-gray-500">
                <Edit className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Click "Edit Content" to customize the newsletter</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {showPreview && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Email Preview</CardTitle>
              <Button onClick={() => setShowPreview(false)} variant="outline">
                Close Preview
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div
              dangerouslySetInnerHTML={{
                __html: generateNewsletterHTML(content, socialLinks)
              }}
              style={{
                maxWidth: '600px',
                margin: '0 auto',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                overflow: 'hidden'
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Send Campaign Dialog */}
      {showSendDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Send Newsletter Campaign</h3>
              <Button onClick={() => setShowSendDialog(false)} variant="outline">
                X
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Recipient Selection</label>
                <div className="flex gap-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="all"
                      checked={recipientType === 'all'}
                      onChange={(e) => setRecipientType(e.target.value as 'all' | 'selected')}
                    />
                    <span className="text-sm">Send to All Active Subscribers ({subscribers.length})</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="selected"
                      checked={recipientType === 'selected'}
                      onChange={(e) => setRecipientType(e.target.value as 'all' | 'selected')}
                    />
                    <span className="text-sm">Send to Selected Recipients</span>
                  </label>
                </div>
              </div>

              {recipientType === 'selected' && (
                <div className="border p-4 rounded max-h-60 overflow-y-auto">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Select Recipients</span>
                    <Button
                      onClick={() => setSelectedRecipients(subscribers.map(s => s.id))}
                      variant="outline"
                      size="sm"
                    >
                      Select All
                    </Button>
                  </div>
                  {subscribers.map((subscriber) => (
                    <div key={subscriber.id} className="flex items-center space-x-2 py-2">
                      <input
                        type="checkbox"
                        checked={selectedRecipients.includes(subscriber.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedRecipients([...selectedRecipients, subscriber.id])
                          } else {
                            setSelectedRecipients(selectedRecipients.filter(id => id !== subscriber.id))
                          }
                        }}
                      />
                      <span className="text-sm">{subscriber.email}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Campaign Details:</strong><br/>
                  Subject: {content.headline}<br/>
                  Recipients: {recipientType === 'all' ? subscribers.length : selectedRecipients.length}<br/>
                  Template: Eliquick Newsletter
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <Button onClick={() => setShowSendDialog(false)} variant="outline">
                  Cancel
                </Button>
                <Button onClick={confirmSend} disabled={isSending} className="bg-blue-600 hover:bg-blue-700">
                  {isSending ? 'Sending...' : 'Send Campaign'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
