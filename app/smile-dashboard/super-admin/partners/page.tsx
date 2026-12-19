'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { RefreshCw, Building2, Mail, Phone, Check, X } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Partners() {
  const [loading, setLoading] = useState(true)
  const [partners, setPartners] = useState<any[]>([])

  useEffect(() => {
    fetchPartners()
  }, [])

  const fetchPartners = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('partnership_applications')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })

      if (data) setPartners(data)
    } catch (error) {
      toast.error('Failed to load partners')
    } finally {
      setLoading(false)
    }
  }

  const handleRevoke = async (id: string) => {
    if (!confirm('Are you sure you want to revoke this partner?')) return
    
    try {
      const { error } = await supabase
        .from('partnership_applications')
        .update({ status: 'rejected' })
        .eq('id', id)

      if (error) throw error
      toast.success('Partner revoked')
      fetchPartners()
    } catch (error) {
      toast.error('Failed to revoke partner')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Partners</h2>
          <p className="text-smile-charcoal/60">View approved organization partners</p>
        </div>
        <Button onClick={fetchPartners} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Approved Partners</CardTitle>
          <CardDescription>
            Partners who have applied via "Partner With Us" and been approved by Super Admin
          </CardDescription>
        </CardHeader>
        <CardContent>
          {partners.length === 0 ? (
            <div className="text-center py-12 text-smile-charcoal/60">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-smile-purple/30" />
              <p>No approved partners yet</p>
              <p className="text-sm mt-2">Partners will appear here after approval</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization Name</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Partnership Type</TableHead>
                  <TableHead>Date Applied</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partners.map((partner) => (
                  <TableRow key={partner.id}>
                    <TableCell className="font-medium">{partner.organization_name}</TableCell>
                    <TableCell>{partner.contact_person}</TableCell>
                    <TableCell>
                      <a href={`mailto:${partner.email}`} className="text-smile-purple hover:underline flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        {partner.email}
                      </a>
                    </TableCell>
                    <TableCell>
                      <a href={`tel:${partner.phone}`} className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        {partner.phone}
                      </a>
                    </TableCell>
                    <TableCell>{partner.partnership_type}</TableCell>
                    <TableCell>{new Date(partner.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRevoke(partner.id)}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Revoke
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card className="bg-smile-lavender border-smile-purple/20">
        <CardHeader>
          <CardTitle className="text-smile-purple">How Partners Are Added</CardTitle>
        </CardHeader>
        <CardContent className="text-smile-charcoal/80 text-sm">
          <ol className="list-decimal list-inside space-y-2">
            <li>Partners apply via the <span className="font-semibold">"Partner With Us"</span> form on the website</li>
            <li>Super Admin reviews applications in <span className="font-semibold">Partnership Applications</span></li>
            <li>Approved partners automatically appear here on the Partners page</li>
            <li>Super Admin can revoke partners at any time using the Revoke button</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
