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
import { Plus, Trash2, RefreshCw, Upload, X, FileText, Globe } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function FieldVisits() {
  const [loading, setLoading] = useState(true)
  const [visits, setVisits] = useState<any[]>([])
  const [newVisit, setNewVisit] = useState({
    title: '',
    visit_date: new Date().toISOString().split('T')[0],
    location: '',
    visit_type: 'monitoring',
    participants: '',
    objectives: '',
    findings: '',
    recommendations: '',
    report_url: ''
  })

  useEffect(() => {
    fetchVisits()
  }, [])

  const fetchVisits = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('field_visits')
        .select('*')
        .order('visit_date', { ascending: false })

      if (data) setVisits(data)
    } catch (error) {
      toast.error('Failed to load field visits')
    } finally {
      setLoading(false)
    }
  }

  const addVisit = async () => {
    if (!newVisit.title || !newVisit.visit_date || !newVisit.location) {
      toast.error('Title, date, and location are required')
      return
    }

    try {
      const { error } = await supabase
        .from('field_visits')
        .insert({
          ...newVisit,
          participants: newVisit.participants.split(',').map(p => p.trim())
        })

      if (error) throw error
      toast.success('Field visit added')
      setNewVisit({
        title: '',
        visit_date: new Date().toISOString().split('T')[0],
        location: '',
        visit_type: 'monitoring',
        participants: '',
        objectives: '',
        findings: '',
        recommendations: '',
        report_url: ''
      })
      fetchVisits()
    } catch (error) {
      toast.error('Failed to add field visit')
    }
  }

  const deleteVisit = async (id: string) => {
    try {
      const { error } = await supabase
        .from('field_visits')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Field visit deleted')
      fetchVisits()
    } catch (error) {
      toast.error('Failed to delete field visit')
    }
  }

  const handleReportUpload = async (file: File) => {
    try {
      const url = await uploadImage(file)
      setNewVisit({ ...newVisit, report_url: url })
      toast.success('Report uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload report')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Field Visits</h2>
          <p className="text-smile-charcoal/60">Manage field visit records</p>
        </div>
        <Button onClick={fetchVisits} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Field Visit</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input value={newVisit.title} onChange={(e) => setNewVisit({ ...newVisit, title: e.target.value })} />
            </div>
            <div>
              <Label>Visit Date</Label>
              <Input type="date" value={newVisit.visit_date} onChange={(e) => setNewVisit({ ...newVisit, visit_date: e.target.value })} />
            </div>
            <div>
              <Label>Location</Label>
              <Input value={newVisit.location} onChange={(e) => setNewVisit({ ...newVisit, location: e.target.value })} />
            </div>
            <div>
              <Label>Visit Type</Label>
              <select
                value={newVisit.visit_type}
                onChange={(e) => setNewVisit({ ...newVisit, visit_type: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="monitoring">Monitoring</option>
                <option value="assessment">Assessment</option>
                <option value="outreach">Outreach</option>
                <option value="meeting">Meeting</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Label>Participants (comma-separated)</Label>
              <Input value={newVisit.participants} onChange={(e) => setNewVisit({ ...newVisit, participants: e.target.value })} placeholder="e.g., John Doe, Jane Smith" />
            </div>
            <div className="md:col-span-2">
              <Label>Objectives</Label>
              <Textarea value={newVisit.objectives} onChange={(e) => setNewVisit({ ...newVisit, objectives: e.target.value })} rows={2} />
            </div>
            <div className="md:col-span-2">
              <Label>Findings</Label>
              <Textarea value={newVisit.findings} onChange={(e) => setNewVisit({ ...newVisit, findings: e.target.value })} rows={2} />
            </div>
            <div className="md:col-span-2">
              <Label>Recommendations</Label>
              <Textarea value={newVisit.recommendations} onChange={(e) => setNewVisit({ ...newVisit, recommendations: e.target.value })} rows={2} />
            </div>
            <div className="md:col-span-2">
              <Label>Report Upload</Label>
              <div className="flex items-center gap-4 mt-2">
                <Input type="file" accept=".pdf" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleReportUpload(file) }} />
                {newVisit.report_url && (
                  <div className="flex items-center gap-2">
                    <a href={newVisit.report_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View Report
                    </a>
                    <button onClick={() => setNewVisit({ ...newVisit, report_url: '' })} className="text-red-500 hover:text-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addVisit} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Field Visit
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Field Visits</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Report</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visits.map((visit) => (
                <TableRow key={visit.id}>
                  <TableCell className="font-medium">{visit.title}</TableCell>
                  <TableCell>{visit.visit_date}</TableCell>
                  <TableCell>{visit.location}</TableCell>
                  <TableCell>{visit.visit_type}</TableCell>
                  <TableCell>
                    {visit.report_url ? (
                      <a href={visit.report_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        View
                      </a>
                    ) : (
                      <span className="text-smile-charcoal/40">No report</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteVisit(visit.id)}>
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
