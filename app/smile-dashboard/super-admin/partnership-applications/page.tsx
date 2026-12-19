'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { RefreshCw, CheckCircle, XCircle, Clock, Upload, X } from 'lucide-react'
import { uploadImage } from '@/lib/upload'

export default function PartnershipApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadingId, setUploadingId] = useState<string | null>(null)

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const { data } = await supabase
        .from('partnership_applications')
        .select('*')
        .order('submitted_at', { ascending: false })

      if (data) setApplications(data)
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const updateStatus = async (id: string, status: string) => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      await supabase
        .from('partnership_applications')
        .update({ status })
        .eq('id', id)
      fetchApplications()
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const handleLogoUpload = async (id: string, file: File) => {
    setUploadingId(id)
    try {
      const url = await uploadImage(file)
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      await supabase
        .from('partnership_applications')
        .update({ logo_url: url })
        .eq('id', id)
      fetchApplications()
    } catch (error) {
      console.error('Error uploading logo:', error)
    } finally {
      setUploadingId(null)
    }
  }

  const handleLogoRemove = async (id: string) => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      await supabase
        .from('partnership_applications')
        .update({ logo_url: null })
        .eq('id', id)
      fetchApplications()
    } catch (error) {
      console.error('Error removing logo:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'Rejected': return <XCircle className="w-5 h-5 text-red-500" />
      default: return <Clock className="w-5 h-5 text-yellow-500" />
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Partnership Applications</h2>
          <p className="text-smile-charcoal/60">View and manage partnership applications</p>
        </div>
        <Button onClick={fetchApplications} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4">
        {applications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-smile-charcoal/60">
              No partnership applications yet
            </CardContent>
          </Card>
        ) : (
          applications.map((app) => (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {app.logo_url ? (
                      <img src={app.logo_url} alt={app.organization_name} className="h-16 w-16 object-contain" />
                    ) : (
                      <div className="h-16 w-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                        No Logo
                      </div>
                    )}
                    <div>
                      <CardTitle>{app.organization_name}</CardTitle>
                      <CardDescription>{app.contact_person} • {app.email}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(app.status)}
                    <span className="text-sm">{app.status}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p><span className="font-semibold">Phone:</span> {app.phone}</p>
                  <p><span className="font-semibold">Organization Type:</span> {app.organization_type}</p>
                  <p><span className="font-semibold">Partnership Type:</span> {app.partnership_type}</p>
                  <p><span className="font-semibold">Description:</span> {app.description}</p>
                  <p className="text-smile-charcoal/50 text-xs">Submitted: {new Date(app.submitted_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2 mt-4 flex-wrap">
                  <Button size="sm" onClick={() => updateStatus(app.id, 'Approved')} variant="outline" className="text-green-600 hover:text-green-700">Approve</Button>
                  <Button size="sm" onClick={() => updateStatus(app.id, 'Rejected')} variant="outline" className="text-red-600 hover:text-red-700">Reject</Button>
                  <div className="flex items-center gap-2 ml-auto">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleLogoUpload(app.id, file)
                      }}
                      disabled={uploadingId === app.id}
                      className="text-xs"
                    />
                    {app.logo_url && (
                      <Button size="sm" variant="ghost" onClick={() => handleLogoRemove(app.id)}>
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
