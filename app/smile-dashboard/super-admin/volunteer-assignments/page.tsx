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
import { Plus, Trash2, RefreshCw, User } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function VolunteerAssignments() {
  const [loading, setLoading] = useState(true)
  const [assignments, setAssignments] = useState<any[]>([])
  const [newAssignment, setNewAssignment] = useState({
    volunteer_id: '',
    project_id: '',
    task_title: '',
    description: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    status: 'assigned',
    hours_worked: '0',
    supervisor_id: '',
    notes: ''
  })

  useEffect(() => {
    fetchAssignments()
  }, [])

  const fetchAssignments = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('volunteer_assignments')
        .select('*')
        .order('start_date', { ascending: false })

      if (data) setAssignments(data)
    } catch (error) {
      toast.error('Failed to load volunteer assignments')
    } finally {
      setLoading(false)
    }
  }

  const addAssignment = async () => {
    if (!newAssignment.task_title || !newAssignment.start_date) {
      toast.error('Task title and start date are required')
      return
    }

    try {
      const { error } = await supabase
        .from('volunteer_assignments')
        .insert({
          ...newAssignment,
          hours_worked: parseFloat(newAssignment.hours_worked)
        })

      if (error) throw error
      toast.success('Volunteer assignment added')
      setNewAssignment({
        volunteer_id: '',
        project_id: '',
        task_title: '',
        description: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        status: 'assigned',
        hours_worked: '0',
        supervisor_id: '',
        notes: ''
      })
      fetchAssignments()
    } catch (error) {
      toast.error('Failed to add volunteer assignment')
    }
  }

  const updateAssignment = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('volunteer_assignments')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Assignment updated')
      fetchAssignments()
    } catch (error) {
      toast.error('Failed to update assignment')
    }
  }

  const deleteAssignment = async (id: string) => {
    try {
      const { error } = await supabase
        .from('volunteer_assignments')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Assignment deleted')
      fetchAssignments()
    } catch (error) {
      toast.error('Failed to delete assignment')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Volunteer Assignments</h2>
          <p className="text-smile-charcoal/60">Manage volunteer task assignments</p>
        </div>
        <Button onClick={fetchAssignments} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Volunteer Assignment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Task Title</Label>
              <Input
                value={newAssignment.task_title}
                onChange={(e) => setNewAssignment({ ...newAssignment, task_title: e.target.value })}
              />
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={newAssignment.start_date}
                onChange={(e) => setNewAssignment({ ...newAssignment, start_date: e.target.value })}
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={newAssignment.end_date}
                onChange={(e) => setNewAssignment({ ...newAssignment, end_date: e.target.value })}
              />
            </div>
            <div>
              <Label>Status</Label>
              <select
                value={newAssignment.status}
                onChange={(e) => setNewAssignment({ ...newAssignment, status: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <Label>Hours Worked</Label>
              <Input
                type="number"
                value={newAssignment.hours_worked}
                onChange={(e) => setNewAssignment({ ...newAssignment, hours_worked: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={newAssignment.description}
                onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="md:col-span-2">
              <Button onClick={addAssignment} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Assignment
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Volunteer Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell className="font-medium">{assignment.task_title}</TableCell>
                  <TableCell>{assignment.start_date}</TableCell>
                  <TableCell>{assignment.end_date || 'Ongoing'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      assignment.status === 'completed' ? 'bg-green-100 text-green-800' :
                      assignment.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      assignment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {assignment.status}
                    </span>
                  </TableCell>
                  <TableCell>{assignment.hours_worked}h</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteAssignment(assignment.id)}>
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
