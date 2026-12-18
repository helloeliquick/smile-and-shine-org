'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function BeneficiaryManagement() {
  const [loading, setLoading] = useState(true)
  const [beneficiaries, setBeneficiaries] = useState<any[]>([])
  const [newBeneficiary, setNewBeneficiary] = useState({
    full_name: '',
    category: '',
    age: 0,
    gender: '',
    location: '',
    county: '',
    phone: '',
    email: '',
    guardian_name: '',
    guardian_contact: '',
    program_involvement: '',
    notes: '',
    is_sensitive: false
  })

  useEffect(() => {
    fetchBeneficiaries()
  }, [])

  const fetchBeneficiaries = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('beneficiaries')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setBeneficiaries(data)
    } catch (error) {
      toast.error('Failed to load beneficiaries')
    } finally {
      setLoading(false)
    }
  }

  const addBeneficiary = async () => {
    if (!newBeneficiary.full_name) {
      toast.error('Name is required')
      return
    }

    try {
      const { error } = await supabase
        .from('beneficiaries')
        .insert(newBeneficiary)

      if (error) throw error
      toast.success('Beneficiary added')
      setNewBeneficiary({
        full_name: '',
        category: '',
        age: 0,
        gender: '',
        location: '',
        county: '',
        phone: '',
        email: '',
        guardian_name: '',
        guardian_contact: '',
        program_involvement: '',
        notes: '',
        is_sensitive: false
      })
      fetchBeneficiaries()
    } catch (error) {
      toast.error('Failed to add beneficiary')
    }
  }

  const updateBeneficiary = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('beneficiaries')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Beneficiary updated')
      fetchBeneficiaries()
    } catch (error) {
      toast.error('Failed to update beneficiary')
    }
  }

  const deleteBeneficiary = async (id: string) => {
    try {
      const { error } = await supabase
        .from('beneficiaries')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Beneficiary deleted')
      fetchBeneficiaries()
    } catch (error) {
      toast.error('Failed to delete beneficiary')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Beneficiary Management</h2>
          <p className="text-smile-charcoal/60">Manage all beneficiaries</p>
        </div>
        <Button onClick={fetchBeneficiaries} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Beneficiary */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Beneficiary</CardTitle>
          <CardDescription>Register a new beneficiary</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <Label>Full Name</Label>
              <Input
                value={newBeneficiary.full_name}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, full_name: e.target.value })}
                placeholder="Beneficiary name"
              />
            </div>
            <div>
              <Label>Category</Label>
              <select
                value={newBeneficiary.category}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, category: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select category</option>
                <option value="individual">Individual</option>
                <option value="family">Family</option>
                <option value="school">School</option>
                <option value="community_group">Community Group</option>
              </select>
            </div>
            <div>
              <Label>Age</Label>
              <Input
                type="number"
                value={newBeneficiary.age}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, age: parseInt(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div>
              <Label>Gender</Label>
              <select
                value={newBeneficiary.gender}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, gender: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={newBeneficiary.location}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, location: e.target.value })}
                placeholder="Village/area"
              />
            </div>
            <div>
              <Label>County</Label>
              <Input
                value={newBeneficiary.county}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, county: e.target.value })}
                placeholder="West Pokot"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={newBeneficiary.phone}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, phone: e.target.value })}
                placeholder="+254..."
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={newBeneficiary.email}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div>
              <Label>Guardian Name (if minor)</Label>
              <Input
                value={newBeneficiary.guardian_name}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, guardian_name: e.target.value })}
                placeholder="Guardian name"
              />
            </div>
            <div>
              <Label>Guardian Contact</Label>
              <Input
                value={newBeneficiary.guardian_contact}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, guardian_contact: e.target.value })}
                placeholder="+254..."
              />
            </div>
            <div className="md:col-span-3">
              <Label>Program Involvement</Label>
              <Textarea
                value={newBeneficiary.program_involvement}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, program_involvement: e.target.value })}
                rows={2}
                placeholder="Programs beneficiary is involved in..."
              />
            </div>
            <div className="md:col-span-3">
              <Label>Notes</Label>
              <Textarea
                value={newBeneficiary.notes}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, notes: e.target.value })}
                rows={2}
                placeholder="Additional notes..."
              />
            </div>
            <div className="md:col-span-3 flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={newBeneficiary.is_sensitive}
                  onCheckedChange={(checked) => setNewBeneficiary({ ...newBeneficiary, is_sensitive: checked })}
                />
                <Label>Mark as Sensitive (SRHR/Child Protection)</Label>
              </div>
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button onClick={addBeneficiary} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Beneficiary
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Beneficiaries */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Beneficiaries</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Sensitive</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {beneficiaries.map((beneficiary) => (
                <TableRow key={beneficiary.id}>
                  <TableCell className="font-medium">{beneficiary.full_name}</TableCell>
                  <TableCell>{beneficiary.category}</TableCell>
                  <TableCell>{beneficiary.age}</TableCell>
                  <TableCell>{beneficiary.gender}</TableCell>
                  <TableCell>{beneficiary.location}</TableCell>
                  <TableCell>
                    <Switch
                      checked={beneficiary.is_sensitive}
                      onCheckedChange={(checked) => updateBeneficiary(beneficiary.id, { is_sensitive: checked })}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteBeneficiary(beneficiary.id)}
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
