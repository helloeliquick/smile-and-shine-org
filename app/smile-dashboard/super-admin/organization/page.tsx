'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Save, RefreshCw, Upload } from 'lucide-react'
import { uploadImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function OrganizationProfile() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<any>({})

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('organization_profile')
        .select('*')
        .single()

      if (data) setProfile(data)
    } catch (error) {
      toast.error('Failed to load organization profile')
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('organization_profile')
        .upsert(profile)

      if (error) throw error
      toast.success('Organization profile saved')
    } catch (error) {
      toast.error('Failed to save profile')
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
          <h2 className="text-2xl font-bold">Organization Profile</h2>
          <p className="text-smile-charcoal/60">Manage organization information</p>
        </div>
        <Button onClick={fetchProfile} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organization Information</CardTitle>
          <CardDescription>Update your organization's public profile</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Organization Name</Label>
              <Input
                value={profile.name || ''}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Smile & Shine Foundation"
              />
            </div>
            <div>
              <Label>Tagline</Label>
              <Input
                value={profile.tagline || ''}
                onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                placeholder="Empowering Communities. Advancing Dignity."
              />
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={profile.description || ''}
                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                rows={4}
                placeholder="Brief description of your organization..."
              />
            </div>
            <div>
              <Label>Location/County</Label>
              <Input
                value={profile.location || ''}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                placeholder="West Pokot County"
              />
            </div>
            <div>
              <Label>Country</Label>
              <Input
                value={profile.country || ''}
                onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                placeholder="Kenya"
              />
            </div>
            <div>
              <Label>Contact Email</Label>
              <Input
                type="email"
                value={profile.contact_email || ''}
                onChange={(e) => setProfile({ ...profile, contact_email: e.target.value })}
                placeholder="info@smileshine.org"
              />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input
                value={profile.contact_phone || ''}
                onChange={(e) => setProfile({ ...profile, contact_phone: e.target.value })}
                placeholder="+254..."
              />
            </div>
            <div>
              <Label>WhatsApp Number</Label>
              <Input
                value={profile.whatsapp_number || ''}
                onChange={(e) => setProfile({ ...profile, whatsapp_number: e.target.value })}
                placeholder="+254..."
              />
            </div>
            <div>
              <Label>Website URL</Label>
              <Input
                value={profile.website_url || ''}
                onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
                placeholder="https://smileshine.org"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Physical Address</Label>
              <Textarea
                value={profile.physical_address || ''}
                onChange={(e) => setProfile({ ...profile, physical_address: e.target.value })}
                rows={2}
                placeholder="Full physical address..."
              />
            </div>
            <div className="md:col-span-2">
              <Label>Logo Image</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    try {
                      const url = await uploadImage(file)
                      setProfile({ ...profile, logo_url: url })
                      toast.success('Logo uploaded successfully')
                    } catch (error) {
                      toast.error('Failed to upload logo')
                    }
                  }
                }}
                className="mt-2"
              />
              {profile.logo_url && (
                <div className="mt-2">
                  <img src={profile.logo_url} alt="Logo" className="h-20 w-auto object-contain" />
                </div>
              )}
            </div>
          </div>
          <Button onClick={saveProfile} className="w-full" disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
