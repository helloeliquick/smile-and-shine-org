'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react'

export default function DonationApplicationsPage() {
  const [donations, setDonations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchDonations = async () => {
    setLoading(true)
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const { data } = await supabase
        .from('donations')
        .select('*')
        .order('donation_date', { ascending: false })

      if (data) setDonations(data)
    } catch (error) {
      console.error('Error fetching donations:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDonations()
  }, [])

  const updateStatus = async (id: string, status: string) => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      await supabase
        .from('donations')
        .update({ status })
        .eq('id', id)
      fetchDonations()
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Received': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'Rejected': return <XCircle className="w-5 h-5 text-red-500" />
      default: return <Clock className="w-5 h-5 text-yellow-500" />
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Donation Applications</h2>
          <p className="text-smile-charcoal/60">View and manage donation submissions</p>
        </div>
        <Button onClick={fetchDonations} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4">
        {donations.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-smile-charcoal/60">
              No donations yet
            </CardContent>
          </Card>
        ) : (
          donations.map((donation) => (
            <Card key={donation.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{donation.donor_name}</CardTitle>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(donation.status)}
                    <span className="text-sm">{donation.status}</span>
                  </div>
                </div>
                <CardDescription>{donation.email} • {donation.phone}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p><span className="font-semibold">Amount:</span> KES {donation.amount.toLocaleString()}</p>
                  <p><span className="font-semibold">Payment Method:</span> {donation.payment_method}</p>
                  <p><span className="font-semibold">Message:</span> {donation.message || 'No message'}</p>
                  <p className="text-smile-charcoal/50 text-xs">Donated: {new Date(donation.donation_date).toLocaleString()}</p>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" onClick={() => updateStatus(donation.id, 'Received')} variant="outline" className="text-green-600 hover:text-green-700">Mark Received</Button>
                  <Button size="sm" onClick={() => updateStatus(donation.id, 'Rejected')} variant="outline" className="text-red-600 hover:text-red-700">Reject</Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
