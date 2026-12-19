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
import { Plus, Trash2, RefreshCw, Mail, Phone } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function DonorRecords() {
  const [loading, setLoading] = useState(true)
  const [donors, setDonors] = useState<any[]>([])
  const [newDonor, setNewDonor] = useState({
    donor_name: '',
    donor_type: 'individual',
    email: '',
    phone: '',
    address: '',
    total_donated: '0',
    notes: ''
  })

  useEffect(() => {
    fetchDonors()
  }, [])

  const fetchDonors = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('donor_records')
        .select('*')
        .order('total_donated', { ascending: false })

      if (data) setDonors(data)
    } catch (error) {
      toast.error('Failed to load donor records')
    } finally {
      setLoading(false)
    }
  }

  const addDonor = async () => {
    if (!newDonor.donor_name || !newDonor.donor_type) {
      toast.error('Donor name and type are required')
      return
    }

    try {
      const { error } = await supabase
        .from('donor_records')
        .insert({
          ...newDonor,
          total_donated: parseFloat(newDonor.total_donated),
          first_donation_date: new Date().toISOString().split('T')[0]
        })

      if (error) throw error
      toast.success('Donor record added')
      setNewDonor({
        donor_name: '',
        donor_type: 'individual',
        email: '',
        phone: '',
        address: '',
        total_donated: '0',
        notes: ''
      })
      fetchDonors()
    } catch (error) {
      toast.error('Failed to add donor record')
    }
  }

  const updateDonor = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('donor_records')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Donor record updated')
      fetchDonors()
    } catch (error) {
      toast.error('Failed to update donor record')
    }
  }

  const deleteDonor = async (id: string) => {
    try {
      const { error } = await supabase
        .from('donor_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Donor record deleted')
      fetchDonors()
    } catch (error) {
      toast.error('Failed to delete donor record')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Donor Records</h2>
          <p className="text-smile-charcoal/60">Manage donor information and contributions</p>
        </div>
        <Button onClick={fetchDonors} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Donor Record</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Donor Name</Label>
              <Input
                value={newDonor.donor_name}
                onChange={(e) => setNewDonor({ ...newDonor, donor_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Donor Type</Label>
              <select
                value={newDonor.donor_type}
                onChange={(e) => setNewDonor({ ...newDonor, donor_type: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="individual">Individual</option>
                <option value="organization">Organization</option>
                <option value="foundation">Foundation</option>
                <option value="government">Government</option>
              </select>
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={newDonor.email}
                onChange={(e) => setNewDonor({ ...newDonor, email: e.target.value })}
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={newDonor.phone}
                onChange={(e) => setNewDonor({ ...newDonor, phone: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Address</Label>
              <Input
                value={newDonor.address}
                onChange={(e) => setNewDonor({ ...newDonor, address: e.target.value })}
              />
            </div>
            <div>
              <Label>Total Donated</Label>
              <Input
                type="number"
                value={newDonor.total_donated}
                onChange={(e) => setNewDonor({ ...newDonor, total_donated: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Notes</Label>
              <Textarea
                value={newDonor.notes}
                onChange={(e) => setNewDonor({ ...newDonor, notes: e.target.value })}
                rows={2}
              />
            </div>
            <div className="md:col-span-2">
              <Button onClick={addDonor} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Donor Record
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Donor Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Total Donated</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donors.map((donor) => (
                <TableRow key={donor.id}>
                  <TableCell className="font-medium">{donor.donor_name}</TableCell>
                  <TableCell>{donor.donor_type}</TableCell>
                  <TableCell>
                    {donor.email && (
                      <a href={`mailto:${donor.email}`} className="text-smile-purple hover:underline flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        {donor.email}
                      </a>
                    )}
                  </TableCell>
                  <TableCell>
                    {donor.phone && (
                      <a href={`tel:${donor.phone}`} className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        {donor.phone}
                      </a>
                    )}
                  </TableCell>
                  <TableCell>${parseFloat(donor.total_donated).toLocaleString()}</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteDonor(donor.id)}>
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
