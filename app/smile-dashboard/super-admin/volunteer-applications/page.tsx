'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function VolunteerApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('volunteer_applications')
        .select('*')
        .order('submitted_at', { ascending: false })

      if (data) setApplications(data)
    } catch (error) {
      console.error('Error fetching applications:', error)
      toast.error('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const updateStatus = async (id: string, status: string) => {
    try {
      await supabase
        .from('volunteer_applications')
        .update({ status })
        .eq('id', id)
      toast.success(`Application ${status.toLowerCase()}`)
      fetchApplications()
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Failed to update status')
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
          <h2 className="text-2xl font-bold">Volunteer Applications</h2>
          <p className="text-smile-charcoal/60">View and manage volunteer applications</p>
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
              No volunteer applications yet
            </CardContent>
          </Card>
        ) : (
          applications.map((app) => (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{app.full_name}</CardTitle>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(app.status)}
                    <span className="text-sm">{app.status}</span>
                  </div>
                </div>
                <CardDescription>{app.email} • {app.phone}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p><span className="font-semibold">Age:</span> {app.age}</p>
                  <p><span className="font-semibold">Skills:</span> {app.skills}</p>
                  <p><span className="font-semibold">Availability:</span> {app.availability}</p>
                  <p><span className="font-semibold">Motivation:</span> {app.motivation}</p>
                  <p className="text-smile-charcoal/50 text-xs">Submitted: {new Date(app.submitted_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2 mt-4">
                  {app.status === 'Pending' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => updateStatus(app.id, 'Approved')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateStatus(app.id, 'Rejected')}
                        variant="outline"
                        className="text-red-600 hover:text-red-700"
                      >
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
