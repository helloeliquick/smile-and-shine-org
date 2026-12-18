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

export default function Projects() {
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<any[]>([])
  const [thematicAreas, setThematicAreas] = useState<any[]>([])
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    thematic_area_id: '',
    location: '',
    county: '',
    start_date: '',
    end_date: '',
    status: 'planning',
    budget: 0,
    target_beneficiaries: 0,
    actual_beneficiaries: 0,
    objectives: '',
    activities: '',
    expected_outcomes: '',
    achievements: '',
    project_officer_id: '',
    image_url: '',
    is_featured: false
  })

  useEffect(() => {
    fetchProjects()
    fetchThematicAreas()
  }, [])

  const fetchProjects = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setProjects(data)
    } catch (error) {
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  const fetchThematicAreas = async () => {
    try {
      const { data } = await supabase
        .from('thematic_areas')
        .select('*')
        .eq('is_active', true)

      if (data) setThematicAreas(data)
    } catch (error) {
      console.error('Failed to load thematic areas')
    }
  }

  const addProject = async () => {
    if (!newProject.name) {
      toast.error('Project name is required')
      return
    }

    try {
      const { error } = await supabase
        .from('projects')
        .insert(newProject)

      if (error) throw error
      toast.success('Project added')
      setNewProject({
        name: '',
        description: '',
        thematic_area_id: '',
        location: '',
        county: '',
        start_date: '',
        end_date: '',
        status: 'planning',
        budget: 0,
        target_beneficiaries: 0,
        actual_beneficiaries: 0,
        objectives: '',
        activities: '',
        expected_outcomes: '',
        achievements: '',
        project_officer_id: '',
        image_url: '',
        is_featured: false
      })
      fetchProjects()
    } catch (error) {
      toast.error('Failed to add project')
    }
  }

  const updateProject = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Project updated')
      fetchProjects()
    } catch (error) {
      toast.error('Failed to update project')
    }
  }

  const deleteProject = async (id: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Project deleted')
      fetchProjects()
    } catch (error) {
      toast.error('Failed to delete project')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Projects</h2>
          <p className="text-smile-charcoal/60">Manage all projects</p>
        </div>
        <Button onClick={fetchProjects} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Project */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Project</CardTitle>
          <CardDescription>Create a new project</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <Label>Project Name</Label>
              <Input
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="e.g., Menstrual Health Initiative"
              />
            </div>
            <div className="md:col-span-3">
              <Label>Description</Label>
              <Textarea
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                rows={3}
                placeholder="Project description..."
              />
            </div>
            <div>
              <Label>Thematic Area</Label>
              <select
                value={newProject.thematic_area_id}
                onChange={(e) => setNewProject({ ...newProject, thematic_area_id: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="">Select thematic area</option>
                {thematicAreas.map((ta) => (
                  <option key={ta.id} value={ta.id}>{ta.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={newProject.location}
                onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
                placeholder="e.g., Kapenguria"
              />
            </div>
            <div>
              <Label>County</Label>
              <Input
                value={newProject.county}
                onChange={(e) => setNewProject({ ...newProject, county: e.target.value })}
                placeholder="e.g., West Pokot"
              />
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={newProject.start_date}
                onChange={(e) => setNewProject({ ...newProject, start_date: e.target.value })}
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={newProject.end_date}
                onChange={(e) => setNewProject({ ...newProject, end_date: e.target.value })}
              />
            </div>
            <div>
              <Label>Status</Label>
              <select
                value={newProject.status}
                onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                className="w-full px-3 py-2 rounded border border-gray-300"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
            <div>
              <Label>Budget</Label>
              <Input
                type="number"
                value={newProject.budget}
                onChange={(e) => setNewProject({ ...newProject, budget: parseFloat(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div>
              <Label>Target Beneficiaries</Label>
              <Input
                type="number"
                value={newProject.target_beneficiaries}
                onChange={(e) => setNewProject({ ...newProject, target_beneficiaries: parseInt(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button onClick={addProject} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Thematic Area</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Beneficiaries</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell>{project.thematic_area_id}</TableCell>
                  <TableCell>{project.location}</TableCell>
                  <TableCell>
                    <select
                      value={project.status}
                      onChange={(e) => updateProject(project.id, { status: e.target.value })}
                      className="px-2 py-1 rounded border border-gray-300 text-sm"
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="on_hold">On Hold</option>
                    </select>
                  </TableCell>
                  <TableCell>{project.budget.toLocaleString()}</TableCell>
                  <TableCell>{project.actual_beneficiaries || 0}</TableCell>
                  <TableCell>
                    <Switch
                      checked={project.is_featured}
                      onCheckedChange={(checked) => updateProject(project.id, { is_featured: checked })}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteProject(project.id)}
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
