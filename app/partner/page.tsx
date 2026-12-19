'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Handshake, Upload, X } from 'lucide-react'
import { uploadImage } from '@/lib/upload'

export default function PartnerPage() {
  const [loading, setLoading] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    organizationName: '',
    contactPerson: '',
    email: '',
    phone: '',
    organizationType: '',
    partnershipType: '',
    description: ''
  })

  const handleLogoUpload = async (file: File) => {
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setLogoUrl(url)
      toast.success('Logo uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload logo')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )

      const { error } = await supabase
        .from('partnership_applications')
        .insert({
          organization_name: formData.organizationName,
          contact_person: formData.contactPerson,
          email: formData.email,
          phone: formData.phone,
          organization_type: formData.organizationType,
          partnership_type: formData.partnershipType,
          description: formData.description,
          logo_url: logoUrl,
          status: 'Pending',
          submitted_at: new Date().toISOString()
        })

      if (error) throw error

      toast.success('Thank you for your partnership interest! We will contact you shortly.')
      setFormData({
        organizationName: '',
        contactPerson: '',
        email: '',
        phone: '',
        organizationType: '',
        partnershipType: '',
        description: ''
      })
      setLogoUrl('')
    } catch (error) {
      toast.error('Failed to submit application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-smile-lavender to-smile-mint py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-smile-purple rounded-full mb-6">
              <Handshake className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-smile-charcoal mb-4">
              Partner With Us
            </h1>
            <p className="text-lg text-smile-charcoal/70">
              Collaborate with us to create lasting impact
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Partnership Application</CardTitle>
              <CardDescription>
                Tell us about your organization and how you'd like to partner
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="organizationName">Organization Name *</Label>
                  <Input
                    id="organizationName"
                    value={formData.organizationName}
                    onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                    required
                    placeholder="Your Organization"
                  />
                </div>

                <div>
                  <Label htmlFor="logo">Organization Logo</Label>
                  <div className="mt-2">
                    <Input
                      id="logo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleLogoUpload(file)
                      }}
                      disabled={uploading}
                    />
                    {logoUrl && (
                      <div className="mt-3 flex items-center gap-3">
                        <img src={logoUrl} alt="Logo" className="h-16 w-auto object-contain" />
                        <button
                          type="button"
                          onClick={() => setLogoUrl('')}
                          className="text-red-500 hover:text-red-600"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactPerson">Contact Person *</Label>
                    <Input
                      id="contactPerson"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      required
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      placeholder="contact@organization.com"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    placeholder="+254 700 000 000"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="organizationType">Organization Type *</Label>
                    <Input
                      id="organizationType"
                      value={formData.organizationType}
                      onChange={(e) => setFormData({ ...formData, organizationType: e.target.value })}
                      required
                      placeholder="NGO, Corporate, Government, etc."
                    />
                  </div>
                  <div>
                    <Label htmlFor="partnershipType">Partnership Type *</Label>
                    <Input
                      id="partnershipType"
                      value={formData.partnershipType}
                      onChange={(e) => setFormData({ ...formData, partnershipType: e.target.value })}
                      required
                      placeholder="Funding, In-kind, Collaborative, etc."
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Partnership Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    placeholder="Describe how you'd like to partner with Smile & Shine Foundation..."
                    rows={3}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-smile-purple hover:bg-smile-green text-white py-6 text-lg"
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
