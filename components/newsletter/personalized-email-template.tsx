'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Eye, Save, Send, Mail, Edit, Upload, X } from 'lucide-react'
import { toast } from 'sonner'

interface PersonalizedEmailContent {
  subject: string
  preheader: string
  webinar_title: string
  date_time: string
  greeting: string
  body: string
  cta_text: string
  cta_url: string
  image_url: string
  signature_name: string
  signature_role: string
}

interface PersonalizedEmailTemplateProps {
  onSave?: (content: PersonalizedEmailContent) => void
  onPreview?: (content: PersonalizedEmailContent) => void
  onSend?: (content: PersonalizedEmailContent, recipientType: string, selectedRecipients?: any[]) => void
}

export function PersonalizedEmailTemplate({ onSave, onPreview, onSend }: PersonalizedEmailTemplateProps) {
  const variableLabel = "{{first_name}}, {{last_name}}, {{full_name}}, {{email}}"

  const [content, setContent] = useState<PersonalizedEmailContent>({
    subject: 'Webinar Invitation: {{first_name}}',
    preheader: 'Join our exclusive webinar',
    webinar_title: 'Eliquick Learning in a New Era',
    date_time: '25th June at 11:00am',
    greeting: 'Hi {{first_name}},',
    body: 'We are excited to invite you to our exclusive webinar on personalized learning. {{first_name}}, this session will show you how Eliquick can transform your educational journey with AI-powered recommendations and expert-led classes.',
    cta_text: 'Join the Webinar',
    cta_url: 'https://www.eliquick.com/webinar',
    image_url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    signature_name: 'The Eliquick Team',
    signature_role: 'Customer Success'
  })

  const [isEditing, setIsEditing] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [uploading, setUploading] = useState(false)

  const replaceVariables = (text: string, exampleEmail: string = 'john@example.com') => {
    const firstName = exampleEmail.split('@')[0].charAt(0).toUpperCase() + exampleEmail.split('@')[0].slice(1)
    const lastName = 'Doe'
    const fullName = `${firstName} ${lastName}`

    return text
      .replace(/\{\{first_name\}\}/g, firstName)
      .replace(/\{\{last_name\}\}/g, lastName)
      .replace(/\{\{full_name\}\}/g, fullName)
      .replace(/\{\{email\}\}/g, exampleEmail)
  }

  const handleSubmit = () => {
    if (onSave) onSave(content)
    toast.success('Email template saved successfully')
    setIsEditing(false)
  }

  const handlePreview = () => {
    setShowPreview(true)
    if (onPreview) onPreview(content)
  }

  const handleSend = () => {
    if (onSend) onSend(content, 'all')
  }

  const handleImageUpload = async (file: File) => {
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
        setContent({ ...content, image_url: data.url })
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

  const generateHTML = (content: PersonalizedEmailContent): string => {
    const baseUrl = 'https://www.eliquick.com'
    const exampleEmail = 'john@example.com'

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
          .header { display: flex; align-items: center; padding: 30px; background: linear-gradient(135deg, #219EBC 0%, #023047 100%); }
          .header-content { flex: 1; }
          .logo { font-size: 28px; font-weight: bold; color: white; margin: 0 0 10px 0; }
          .webinar-title { font-size: 24px; color: white; margin: 0 0 5px 0; }
          .date-time { color: #8ECAE6; font-size: 16px; margin: 0 0 20px 0; }
          .cta-button { display: inline-block; background: #FFB703; color: #023047; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 5px; }
          .header-image { width: 200px; height: 200px; border-radius: 50%; border: 4px solid #219EBC; object-fit: cover; }
          .webinar-tag { background: #219EBC; color: white; padding: 5px 15px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; margin-bottom: 10px; display: inline-block; }
          .content { padding: 40px 30px; }
          .greeting { color: #023047; font-size: 20px; font-weight: bold; margin-bottom: 15px; }
          .content p { color: #333; font-size: 16px; line-height: 1.8; margin-bottom: 20px; }
          .webinar-info { background: #f0f9ff; padding: 20px; border-left: 4px solid #219EBC; margin: 20px 0; }
          .webinar-info h3 { color: #023047; margin: 0 0 10px 0; }
          .signature { margin-top: 40px; padding-top: 20px; border-top: 2px solid #219EBC; }
          .signature-name { color: #333; font-size: 18px; font-weight: bold; margin-bottom: 5px; }
          .signature-role { color: #666; font-size: 14px; }
          .footer { background-color: #333; padding: 30px; text-align: center; }
          .footer-logo { font-size: 24px; font-weight: bold; color: white; margin-bottom: 15px; }
          .footer p { color: #fff; margin: 10px 0; font-size: 14px; }
          .footer a { color: #219EBC; text-decoration: none; }
          .social-links { margin: 20px 0; }
          .social-links a { color: #fff; text-decoration: none; margin: 0 15px; font-size: 14px; }
          @media (max-width: 600px) {
            .header { flex-direction: column; text-align: center; }
            .header-image { width: 150px; height: 150px; margin: 20px auto; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-content">
              <h1 class="logo">ELIQUICK</h1>
              <div class="webinar-tag">WEBINAR</div>
              <h2 class="webinar-title">${content.webinar_title}</h2>
              <p class="date-time">${content.date_time}</p>
              <a href="${content.cta_url}" class="cta-button">${content.cta_text}</a>
            </div>
            ${content.image_url ? `<img src="${content.image_url}" class="header-image" alt="Webinar" />` : ''}
          </div>

          <div class="content">
            <div class="greeting">${replaceVariables(content.greeting, exampleEmail)}</div>
            <p>${replaceVariables(content.body, exampleEmail)}</p>

            <div class="webinar-info">
              <h3>${content.webinar_title}</h3>
              <p>${content.date_time}</p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${content.cta_url}" class="cta-button">${content.cta_text}</a>
            </div>

            <div class="signature">
              <div class="signature-name">${content.signature_name}</div>
              <div class="signature-role">${content.signature_role}</div>
            </div>
          </div>

          <div class="footer">
            <div class="footer-logo">ELIQUICK</div>
            <p>Thank you for reading!</p>
            <p><a href="mailto:info@eliquick.com">info@eliquick.com</a> | +254 743253763</p>
            <div class="social-links">
              <a href="${baseUrl}">Twitter</a>
              <a href="${baseUrl}">LinkedIn</a>
              <a href="${baseUrl}">Facebook</a>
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
          <span>Personalized Customer Email</span>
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
              <label className="block text-sm font-medium mb-2">Webinar Title</label>
              <Input
                value={content.webinar_title}
                onChange={(e) => setContent({ ...content, webinar_title: e.target.value })}
                placeholder="Webinar title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date & Time</label>
              <Input
                value={content.date_time}
                onChange={(e) => setContent({ ...content, date_time: e.target.value })}
                placeholder="25th June at 11:00am"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Header Image</label>
              <div className="space-y-2">
                <Input
                  value={content.image_url}
                  onChange={(e) => setContent({ ...content, image_url: e.target.value })}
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
                        if (file) handleImageUpload(file)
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
                  {content.image_url && (
                    <Button
                      onClick={() => setContent({ ...content, image_url: '' })}
                      size="sm"
                      variant="outline"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {content.image_url && (
                  <img src={content.image_url} alt="Preview" className="w-full h-32 object-cover rounded border" />
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Greeting (use {variableLabel})</label>
              <Input
                value={content.greeting}
                onChange={(e) => setContent({ ...content, greeting: e.target.value })}
                placeholder="Hi {{first_name}},"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Body Message</label>
              <Textarea
                value={content.body}
                onChange={(e) => setContent({ ...content, body: e.target.value })}
                placeholder="Main email message with variables"
                rows={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">CTA Button Text</label>
              <Input
                value={content.cta_text}
                onChange={(e) => setContent({ ...content, cta_text: e.target.value })}
                placeholder="Join the Webinar"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">CTA URL</label>
              <Input
                value={content.cta_url}
                onChange={(e) => setContent({ ...content, cta_url: e.target.value })}
                placeholder="https://eliquick.com/webinar"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Signature Name</label>
              <Input
                value={content.signature_name}
                onChange={(e) => setContent({ ...content, signature_name: e.target.value })}
                placeholder="Your name or team name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Signature Role</label>
              <Input
                value={content.signature_role}
                onChange={(e) => setContent({ ...content, signature_role: e.target.value })}
                placeholder="Your role or title"
              />
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Click "Edit Content" to customize this personalized email</p>
          </div>
        )}

        {showPreview && (
          <div className="mt-6 border rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 text-sm font-medium">Email Preview (with example variables substituted)</div>
            <div dangerouslySetInnerHTML={{ __html: generateHTML(content) }} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
