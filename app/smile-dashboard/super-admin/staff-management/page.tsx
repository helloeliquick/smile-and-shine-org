'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw, UserPlus } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function StaffManagementPage() {
  const [loading, setLoading] = useState(true)
  const [staff, setStaff] = useState<any[]>([])
  const [newStaff, setNewStaff] = useState({
    full_name: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    bio: ''
  })

  useEffect(() => {
    fetchStaff()
  }, [])

  const fetchStaff = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('role', 'staff')
        .order('created_at', { ascending: false })
      if (data) setStaff(data)
    } catch (error) {
      toast.error('Failed to load staff')
    } finally {
      setLoading(false)
    }
  }

  const addStaff = async () => {
    try {
      // First create the auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newStaff.email,
        password: 'ChangeMe123!', // Default password, should be changed on first login
        options: {
          data: {
            full_name: newStaff.full_name,
            role: 'staff'
          }
        }
      })

      if (authError) throw authError

      // Then create the profile
      const { error: profileError } = await supabase.from('user_profiles').insert({
        id: authData.user?.id,
        full_name: newStaff.full_name,
        email: newStaff.email,
        phone: newStaff.phone,
        role: 'staff',
        bio: newStaff.bio,
        position: newStaff.position,
        department: newStaff.department
      })

      if (profileError) throw profileError

      toast.success('Staff member added successfully')
      setNewStaff({ full_name: '', email: '', phone: '', position: '', department: '', bio: '' })
      fetchStaff()
    } catch (error) {
      toast.error('Failed to add staff member')
    }
  }

  const removeStaff = async (id: string) => {
    try {
      await supabase.from('user_profiles').delete().eq('id', id)
      toast.success('Staff member removed')
      fetchStaff()
    } catch (error) {
      toast.error('Failed to remove staff member')
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Staff Management</h2>
          <p className="text-smile-charcoal/60">Add and manage staff members</p>
        </div>
        <Button onClick={fetchStaff} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Add New Staff Member
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input value={newStaff.full_name} onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={newStaff.phone} onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })} />
            </div>
            <div>
              <Label>Position</Label>
              <Input value={newStaff.position} onChange={(e) => setNewStaff({ ...newStaff, position: e.target.value })} placeholder="e.g., Program Manager" />
            </div>
            <div>
              <Label>Department</Label>
              <Input value={newStaff.department} onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })} placeholder="e.g., Programs" />
            </div>
            <div className="md:col-span-2">
              <Label>Bio (Optional)</Label>
              <Textarea value={newStaff.bio} onChange={(e) => setNewStaff({ ...newStaff, bio: e.target.value })} rows={3} />
            </div>
          </div>
          <Button onClick={addStaff} className="mt-4">
            <Plus className="w-4 h-4 mr-2" />
            Add Staff Member
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Staff Members ({staff.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {staff.length === 0 ? (
            <p className="text-smile-charcoal/60">No staff members yet</p>
          ) : (
            <div className="space-y-3">
              {staff.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-semibold">{member.full_name}</p>
                    <p className="text-sm text-smile-charcoal/60">{member.email}</p>
                    <p className="text-sm text-smile-charcoal/50">{member.position} • {member.department}</p>
                  </div>
                  <Button onClick={() => removeStaff(member.id)} variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
