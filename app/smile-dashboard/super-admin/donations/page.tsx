'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Donations() {
  const [loading, setLoading] = useState(true)
  const [donations, setDonations] = useState<any[]>([])
  const [newDonation, setNewDonation] = useState({
    donor_name: '',
    amount: 0,
    date: '',
    payment_method: '',
    purpose: '',
    reference: '',
    receipt_url: ''
  })

  useEffect(() => {
    fetchDonations()
  }, [])

  const fetchDonations = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('donations')
        .select('*')
        .order('date', { ascending: false })

      if (data) setDonations(data)
    } catch (error) {
      toast.error('Failed to load donations')
    } finally {
      setLoading(false)
    }
  }

  const addDonation = async () => {
    if (!newDonation.donor_name || !newDonation.amount) {
      toast.error('Donor name and amount are required')
      return
    }

    try {
      const { error } = await supabase
        .from('donations')
        .insert(newDonation)

      if (error) throw error
      toast.success('Donation recorded')
      setNewDonation({
        donor_name: '',
        amount: 0,
        date: '',
        payment_method: '',
        purpose: '',
        reference: '',
        receipt_url: ''
      })
      fetchDonations()
    } catch (error) {
      toast.error('Failed to record donation')
    }
  }

  const updateDonation = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('donations')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Donation updated')
      fetchDonations()
    } catch (error) {
      toast.error('Failed to update donation')
    }
  }

  const deleteDonation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('donations')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Donation deleted')
      fetchDonations()
    } catch (error) {
      toast.error('Failed to delete donation')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Donations</h2>
          <p className="text-smile-charcoal/60">Manage all donations</p>
        </div>
        <Button onClick={fetchDonations} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">Total Donations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{donations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">Total Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {donations.reduce((sum, d) => sum + (d.amount || 0), 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-smile-charcoal/60">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {donations
                .filter(d => new Date(d.date).getMonth() === new Date().getMonth())
                .reduce((sum, d) => sum + (d.amount || 0), 0)
                .toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Donation */}
      <Card>
        <CardHeader>
          <CardTitle>Record New Donation</CardTitle>
          <CardDescription>Add a new donation record</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Donor Name</Label>
              <Input
                value={newDonation.donor_name}
                onChange={(e) => setNewDonation({ ...newDonation, donor_name: e.target.value })}
                placeholder="Donor name"
              />
            </div>
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                value={newDonation.amount}
                onChange={(e) => setNewDonation({ ...newDonation, amount: parseFloat(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={newDonation.date}
                onChange={(e) => setNewDonation({ ...newDonation, date: e.target.value })}
              />
            </div>
            <div>
              <Label>Payment Method</Label>
              <select
                value={newDonation.payment_method}
                onChange={(e) => setNewDonation({ ...newDonation, payment_method: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select method</option>
                <option value="cash">Cash</option>
                <option value="mpesa">M-Pesa</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="check">Check</option>
                <option value="online">Online Payment</option>
              </select>
            </div>
            <div>
              <Label>Purpose</Label>
              <Input
                value={newDonation.purpose}
                onChange={(e) => setNewDonation({ ...newDonation, purpose: e.target.value })}
                placeholder="e.g., General Support"
              />
            </div>
            <div>
              <Label>Reference</Label>
              <Input
                value={newDonation.reference}
                onChange={(e) => setNewDonation({ ...newDonation, reference: e.target.value })}
                placeholder="Transaction reference"
              />
            </div>
            <div className="md:col-span-3">
              <Label>Receipt URL</Label>
              <Input
                value={newDonation.receipt_url}
                onChange={(e) => setNewDonation({ ...newDonation, receipt_url: e.target.value })}
                placeholder="https://example.com/receipt.pdf"
              />
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button onClick={addDonation} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Record Donation
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Donations */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Donations</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Donor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donations.map((donation) => (
                <TableRow key={donation.id}>
                  <TableCell className="font-medium">{donation.donor_name}</TableCell>
                  <TableCell>{donation.amount.toLocaleString()}</TableCell>
                  <TableCell>{new Date(donation.date).toLocaleDateString()}</TableCell>
                  <TableCell>{donation.payment_method}</TableCell>
                  <TableCell>{donation.purpose}</TableCell>
                  <TableCell>{donation.reference}</TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteDonation(donation.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
