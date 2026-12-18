'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Eye, Save, Send, Mail, Edit, Share2, Facebook, Twitter, Linkedin, Upload, X } from 'lucide-react'
import { toast } from 'sonner'

interface AnnouncementContent {
  subject: string
  preheader: string
  newsletter_title: string
  subtitle: string
  date: string
  issue: string
  headline: string
  body: string
  quote: string
  quote_author: string
  sidebar_title: string
  sidebar_content: string
  sidebar_image_url: string
  main_image_url: string
  cta_text: string
  cta_url: string
  footer_message: string
}

interface OfficialAnnouncementTemplateProps {
  onSave?: (content: AnnouncementContent) => void
  onPreview?: (content: AnnouncementContent) => void
  onSend?: (content: AnnouncementContent, recipientType: string, selectedRecipients?: any[]) => void
}

export function OfficialAnnouncementTemplate({ onSave, onPreview, onSend }: OfficialAnnouncementTemplateProps) {
  const [content, setContent] = useState<AnnouncementContent>({
    subject: 'Eliquick Newsletter - January 2030',
    preheader: 'Monthly Business Update',
    newsletter_title: 'NEWSLETTER',
    subtitle: 'MONTHLY BUSINESS',
    date: 'January 2030',
    issue: 'Issue 001',
    headline: 'Welcome to Our Monthly Update',
    body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    quote: 'Education is the most powerful weapon which you can use to change the world.',
    quote_author: 'Nelson Mandela',
    sidebar_title: 'Featured',
    sidebar_content: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    sidebar_image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
    main_image_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    cta_text: 'Read More',
    cta_url: 'https://www.eliquick.com',
    footer_message: 'Thank you for being part of the Eliquick community.'
  })

  const [isEditing, setIsEditing] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleSubmit = () => {
    if (onSave) onSave(content)
    toast.success('Announcement saved successfully')
    setIsEditing(false)
  }

  const handlePreview = () => {
    setShowPreview(true)
    if (onPreview) onPreview(content)
  }

  const handleSend = () => {
    if (onSend) onSend(content, 'all')
  }

  const handleImageUpload = async (file: File, field: 'main_image_url' | 'sidebar_image_url') => {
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

  const generateHTML = (content: AnnouncementContent): string => {
    const baseUrl = 'https://www.eliquick.com'
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${content.subject}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { padding: 40px 30px 20px 30px; border-bottom: 3px solid #FFD700; }
          .header-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
          .newsletter-title { font-size: 48px; font-weight: bold; color: #000; margin: 0; letter-spacing: 2px; }
          .date-issue { text-align: right; color: #666; font-size: 14px; }
          .subtitle { font-size: 16px; color: #000; font-weight: 600; letter-spacing: 3px; margin-top: 10px; }
          .content-wrapper { display: flex; }
          .main-content { flex: 2; padding: 30px; }
          .sidebar { flex: 1; background-color: #FFD700; padding: 30px 20px; }
          .main-image { width: 100%; border-radius: 8px; margin-bottom: 20px; }
          .headline { font-size: 28px; font-weight: bold; color: #000; margin: 0 0 20px 0; }
          .body-text { color: #333; font-size: 16px; line-height: 1.8; margin-bottom: 20px; }
          .quote-section { background-color: #f9f9f9; padding: 20px; border-left: 4px solid #FFD700; margin: 30px 0; }
          .quote { font-style: italic; font-size: 18px; color: #333; margin: 0 0 10px 0; }
          .quote-author { font-size: 14px; color: #666; text-align: right; }
          .sidebar-title { font-size: 20px; font-weight: bold; color: #000; margin: 0 0 15px 0; }
          .sidebar-content { color: #333; font-size: 14px; line-height: 1.6; margin-bottom: 20px; }
          .sidebar-image { width: 100%; border-radius: 8px; }
          .cta { text-align: center; margin: 30px 0; }
          .cta-button { display: inline-block; background: #000; color: #FFD700; padding: 15px 40px; text-decoration: none; font-weight: bold; font-size: 16px; border: 2px solid #FFD700; }
          .footer { background-color: #000; padding: 30px; text-align: center; }
          .footer-logo { font-size: 24px; font-weight: bold; color: #FFD700; margin-bottom: 15px; }
          .footer p { color: #fff; margin: 10px 0; font-size: 14px; }
          .footer a { color: #FFD700; text-decoration: none; }
          .social-links { margin: 20px 0; }
          .social-links a { color: #fff; text-decoration: none; margin: 0 15px; font-size: 14px; }
          @media (max-width: 600px) {
            .content-wrapper { flex-direction: column; }
            .header-top { flex-direction: column; text-align: center; }
            .date-issue { text-align: center; margin-top: 10px; }
            .newsletter-title { font-size: 36px; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-top">
              <h1 class="newsletter-title">${content.newsletter_title}</h1>
              <div class="date-issue">
                <div>${content.date}</div>
                <div>${content.issue}</div>
              </div>
            </div>
            <div class="subtitle">${content.subtitle}</div>
          </div>

          <div class="content-wrapper">
            <div class="main-content">
              ${content.main_image_url ? `<img src="${content.main_image_url}" class="main-image" alt="Main Image" />` : ''}
              <h2 class="headline">${content.headline}</h2>
              <p class="body-text">${content.body}</p>

              <div class="quote-section">
                <p class="quote">"${content.quote}"</p>
                <p class="quote-author">— ${content.quote_author}</p>
              </div>

              <div class="cta">
                <a href="${content.cta_url}" class="cta-button">${content.cta_text}</a>
              </div>
            </div>

            <div class="sidebar">
              <h3 class="sidebar-title">${content.sidebar_title}</h3>
              <p class="sidebar-content">${content.sidebar_content}</p>
              ${content.sidebar_image_url ? `<img src="${content.sidebar_image_url}" class="sidebar-image" alt="Sidebar Image" />` : ''}
            </div>
          </div>

          <div class="footer">
            <div class="footer-logo">ELIQUICK</div>
            <p>${content.footer_message}</p>
            <p><a href="mailto:info@eliquick.com">info@eliquick.com</a> | +254 743253763</p>
            <div class="social-links">
              <a href="${baseUrl}">Facebook</a>
              <a href="${baseUrl}">Twitter</a>
              <a href="${baseUrl}">LinkedIn</a>
              <a href="${baseUrl}">Instagram</a>
            </div>
            <p><a href="${baseUrl}/unsubscribe">Unsubscribe</a> | <a href="${baseUrl}/privacy">Privacy Policy</a></p>
            <p>© 2026 Eliquick. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Official Company Announcement</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
              <Edit className="h-4 w-4 mr-2" />
              {isEditing ? 'Close' : 'Edit Content'}
            </Button>
            <Button variant="outline" size="sm" onClick={handlePreview}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button variant="outline" size="sm" onClick={handleSubmit}>
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button size="sm" onClick={handleSend}>
              <Send className="h-4 w-4 mr-2" />
              Send Campaign
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Subject Line</label>
              <Input
                value={content.subject}
                onChange={(e) => setContent({ ...content, subject: e.target.value })}
                placeholder="Email subject line"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Preheader (preview text)</label>
              <Input
                value={content.preheader}
                onChange={(e) => setContent({ ...content, preheader: e.target.value })}
                placeholder="Brief preview text"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Newsletter Title</label>
              <Input
                value={content.newsletter_title}
                onChange={(e) => setContent({ ...content, newsletter_title: e.target.value })}
                placeholder="NEWSLETTER"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Subtitle</label>
              <Input
                value={content.subtitle}
                onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
                placeholder="MONTHLY BUSINESS"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <Input
                  value={content.date}
                  onChange={(e) => setContent({ ...content, date: e.target.value })}
                  placeholder="January 2030"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Issue</label>
                <Input
                  value={content.issue}
                  onChange={(e) => setContent({ ...content, issue: e.target.value })}
                  placeholder="Issue 001"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Headline</label>
              <Input
                value={content.headline}
                onChange={(e) => setContent({ ...content, headline: e.target.value })}
                placeholder="Main headline"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Main Image</label>
              <div className="space-y-2">
                <Input
                  value={content.main_image_url}
                  onChange={(e) => setContent({ ...content, main_image_url: e.target.value })}
                  placeholder="Upload image or enter URL"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      const input = document.createElement('input')
                      input.type = 'file'
                      input.accept = 'image/*'
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0]
                        if (file) handleImageUpload(file, 'main_image_url')
                      }
                      input.click()
                    }}
                    disabled={uploading}
                    size="sm"
                    variant="outline"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload'}
                  </Button>
                  {content.main_image_url && (
                    <Button
                      onClick={() => setContent({ ...content, main_image_url: '' })}
                      size="sm"
                      variant="outline"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {content.main_image_url && (
                  <img src={content.main_image_url} alt="Preview" className="w-full h-32 object-cover rounded border" />
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Body Content</label>
              <Textarea
                value={content.body}
                onChange={(e) => setContent({ ...content, body: e.target.value })}
                placeholder="Main content"
                rows={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Quote</label>
              <Textarea
                value={content.quote}
                onChange={(e) => setContent({ ...content, quote: e.target.value })}
                placeholder="Inspirational quote"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Quote Author</label>
              <Input
                value={content.quote_author}
                onChange={(e) => setContent({ ...content, quote_author: e.target.value })}
                placeholder="Author name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sidebar Title</label>
              <Input
                value={content.sidebar_title}
                onChange={(e) => setContent({ ...content, sidebar_title: e.target.value })}
                placeholder="Featured"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sidebar Content</label>
              <Textarea
                value={content.sidebar_content}
                onChange={(e) => setContent({ ...content, sidebar_content: e.target.value })}
                placeholder="Sidebar content"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sidebar Image</label>
              <div className="space-y-2">
                <Input
                  value={content.sidebar_image_url}
                  onChange={(e) => setContent({ ...content, sidebar_image_url: e.target.value })}
                  placeholder="Upload image or enter URL"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      const input = document.createElement('input')
                      input.type = 'file'
                      input.accept = 'image/*'
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0]
                        if (file) handleImageUpload(file, 'sidebar_image_url')
                      }
                      input.click()
                    }}
                    disabled={uploading}
                    size="sm"
                    variant="outline"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload'}
                  </Button>
                  {content.sidebar_image_url && (
                    <Button
                      onClick={() => setContent({ ...content, sidebar_image_url: '' })}
                      size="sm"
                      variant="outline"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {content.sidebar_image_url && (
                  <img src={content.sidebar_image_url} alt="Preview" className="w-full h-32 object-cover rounded border" />
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">CTA Button Text</label>
              <Input
                value={content.cta_text}
                onChange={(e) => setContent({ ...content, cta_text: e.target.value })}
                placeholder="Read More"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">CTA URL</label>
              <Input
                value={content.cta_url}
                onChange={(e) => setContent({ ...content, cta_url: e.target.value })}
                placeholder="https://eliquick.com/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Footer Message</label>
              <Input
                value={content.footer_message}
                onChange={(e) => setContent({ ...content, footer_message: e.target.value })}
                placeholder="Footer message"
              />
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Click "Edit Content" to customize this announcement</p>
          </div>
        )}

        {showPreview && (
          <div className="mt-6 border rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 text-sm font-medium">Email Preview</div>
            <div dangerouslySetInnerHTML={{ __html: generateHTML(content) }} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
