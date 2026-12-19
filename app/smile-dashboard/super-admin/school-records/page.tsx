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
import { Plus, Trash2, RefreshCw, Building2 } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function SchoolRecords() {
  const [loading, setLoading] = useState(true)
  const [schools, setSchools] = useState<any[]>([])
  const [newSchool, setNewSchool] = useState({
    school_name: '',
    location: '',
    county: '',
    contact_person: '',
    contact_phone: '',
    contact_email: '',
    total_students: '',
    partnership_status: 'none',
    partnership_start_date: '',
    notes: ''
  })

  useEffect(() => {
    fetchSchools()
  }, [])

  const fetchSchools = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('school_records')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setSchools(data)
    } catch (error) {
      toast.error('Failed to load school records')
    } finally {
      setLoading(false)
    }
  }

  const addSchool = async () => {
    if (!newSchool.school_name || !newSchool.location) {
      toast.error('School name and location are required')
      return
    }

    try {
      const { error } = await supabase
        .from('school_records')
        .insert({
          ...newSchool,
          total_students: newSchool.total_students ? parseInt(newSchool.total_students) : null
        })

      if (error) throw error
      toast.success('School record added')
      setNewSchool({
        school_name: '',
        location: '',
        county: '',
        contact_person: '',
        contact_phone: '',
        contact_email: '',
        total_students: '',
        partnership_status: 'none',
        partnership_start_date: '',
        notes: ''
      })
      fetchSchools()
    } catch (error) {
      toast.error('Failed to add school record')
    }
  }

  const updateSchool = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('school_records')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('School record updated')
      fetchSchools()
    } catch (error) {
      toast.error('Failed to update school record')
    }
  }

  const deleteSchool = async (id: string) => {
    try {
      const { error } = await supabase
        .from('school_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('School record deleted')
      fetchSchools()
    } catch (error) {
      toast.error('Failed to delete school record')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">School Records</h2>
          <p className="text-smile-charcoal/60">Manage school partnerships and records</p>
        </div>
        <Button onClick={fetchSchools} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add School Record</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>School Name</Label>
              <Input
                value={newSchool.school_name}
                onChange={(e) => setNewSchool({ ...newSchool, school_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={newSchool.location}
                onChange={(e) => setNewSchool({ ...newSchool, location: e.target.value })}
              />
            </div>
            <div>
              <Label>County</Label>
              <Input
                value={newSchool.county}
                onChange={(e) => setNewSchool({ ...newSchool, county: e.target.value })}
              />
            </div>
            <div>
              <Label>Contact Person</Label>
              <Input
                value={newSchool.contact_person}
                onChange={(e) => setNewSchool({ ...newSchool, contact_person: e.target.value })}
              />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input
                value={newSchool.contact_phone}
                onChange={(e) => setNewSchool({ ...newSchool, contact_phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Contact Email</Label>
              <Input
                type="email"
                value={newSchool.contact_email}
                onChange={(e) => setNewSchool({ ...newSchool, contact_email: e.target.value })}
              />
            </div>
            <div>
              <Label>Total Students</Label>
              <Input
                type="number"
                value={newSchool.total_students}
                onChange={(e) => setNewSchool({ ...newSchool, total_students: e.target.value })}
              />
            </div>
            <div>
              <Label>Partnership Status</Label>
              <select
                value={newSchool.partnership_status}
                onChange={(e) => setNewSchool({ ...newSchool, partnership_status: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="none">None</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <Label>Partnership Start Date</Label>
              <Input
                type="date"
                value={newSchool.partnership_start_date}
                onChange={(e) => setNewSchool({ ...newSchool, partnership_start_date: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Notes</Label>
              <Textarea
                value={newSchool.notes}
                onChange={(e) => setNewSchool({ ...newSchool, notes: e.target.value })}
                rows={2}
              />
            </div>
            <div className="md:col-span-2">
              <Button onClick={addSchool} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add School Record
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>School Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>School Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>County</TableHead>
                <TableHead>Students</TableHead>
                <TableHead>Partnership</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schools.map((school) => (
                <TableRow key={school.id}>
                  <TableCell className="font-medium">{school.school_name}</TableCell>
                  <TableCell>{school.location}</TableCell>
                  <TableCell>{school.county}</TableCell>
                  <TableCell>{school.total_students || 'N/A'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      school.partnership_status === 'active' ? 'bg-green-100 text-green-800' :
                      school.partnership_status === 'inactive' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {school.partnership_status}
                    </span>
                  </TableCell>
                  <TableCell>{school.contact_person}</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteSchool(school.id)}>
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
