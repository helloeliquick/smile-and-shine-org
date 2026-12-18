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

export default function Activities() {
  const [loading, setLoading] = useState(true)
  const [activities, setActivities] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [newActivity, setNewActivity] = useState({
    title: '',
    project_id: '',
    date: '',
    location: '',
    target_group: '',
    participants: 0,
    objectives: '',
    outputs: '',
    outcomes: '',
    report: '',
    evidence_images: ''
  })

  useEffect(() => {
    fetchActivities()
    fetchProjects()
  }, [])

  const fetchActivities = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('activities')
        .select('*')
        .order('date', { ascending: false })

      if (data) setActivities(data)
    } catch (error) {
      toast.error('Failed to load activities')
    } finally {
      setLoading(false)
    }
  }

  const fetchProjects = async () => {
    try {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('status', 'active')

      if (data) setProjects(data)
    } catch (error) {
      console.error('Failed to load projects')
    }
  }

  const addActivity = async () => {
    if (!newActivity.title || !newActivity.project_id) {
      toast.error('Title and project are required')
      return
    }

    try {
      const { error } = await supabase
        .from('activities')
        .insert(newActivity)

      if (error) throw error
      toast.success('Activity added')
      setNewActivity({
        title: '',
        project_id: '',
        date: '',
        location: '',
        target_group: '',
        participants: 0,
        objectives: '',
        outputs: '',
        outcomes: '',
        report: '',
        evidence_images: ''
      })
      fetchActivities()
    } catch (error) {
      toast.error('Failed to add activity')
    }
  }

  const updateActivity = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('activities')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Activity updated')
      fetchActivities()
    } catch (error) {
      toast.error('Failed to update activity')
    }
  }

  const deleteActivity = async (id: string) => {
    try {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Activity deleted')
      fetchActivities()
    } catch (error) {
      toast.error('Failed to delete activity')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Activities</h2>
          <p className="text-smile-charcoal/60">Manage project activities</p>
        </div>
        <Button onClick={fetchActivities} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Activity</CardTitle>
          <CardDescription>Create a new activity for a project</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <Label>Activity Title</Label>
              <Input
                value={newActivity.title}
                onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                placeholder="e.g., School Outreach Program"
              />
            </div>
            <div>
              <Label>Project</Label>
              <select
                value={newActivity.project_id}
                onChange={(e) => setNewActivity({ ...newActivity, project_id: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={newActivity.date}
                onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={newActivity.location}
                onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                placeholder="e.g., Kapenguria Primary School"
              />
            </div>
            <div>
              <Label>Target Group</Label>
              <Input
                value={newActivity.target_group}
                onChange={(e) => setNewActivity({ ...newActivity, target_group: e.target.value })}
                placeholder="e.g., Girls aged 10-18"
              />
            </div>
            <div>
              <Label>Participants</Label>
              <Input
                type="number"
                value={newActivity.participants}
                onChange={(e) => setNewActivity({ ...newActivity, participants: parseInt(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div className="md:col-span-3">
              <Label>Objectives</Label>
              <Textarea
                value={newActivity.objectives}
                onChange={(e) => setNewActivity({ ...newActivity, objectives: e.target.value })}
                rows={2}
                placeholder="Activity objectives..."
              />
            </div>
            <div className="md:col-span-3">
              <Label>Outputs</Label>
              <Textarea
                value={newActivity.outputs}
                onChange={(e) => setNewActivity({ ...newActivity, outputs: e.target.value })}
                rows={2}
                placeholder="Expected outputs..."
              />
            </div>
            <div className="md:col-span-3">
              <Label>Outcomes</Label>
              <Textarea
                value={newActivity.outcomes}
                onChange={(e) => setNewActivity({ ...newActivity, outcomes: e.target.value })}
                rows={2}
                placeholder="Expected outcomes..."
              />
            </div>
            <div className="md:col-span-3">
              <Label>Evidence Images (URLs, comma-separated)</Label>
              <Input
                value={newActivity.evidence_images}
                onChange={(e) => setNewActivity({ ...newActivity, evidence_images: e.target.value })}
                placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
              />
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button onClick={addActivity} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Activity
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell className="font-medium">{activity.title}</TableCell>
                  <TableCell>{activity.project_id}</TableCell>
                  <TableCell>{new Date(activity.date).toLocaleDateString()}</TableCell>
                  <TableCell>{activity.location}</TableCell>
                  <TableCell>{activity.participants}</TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteActivity(activity.id)}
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
