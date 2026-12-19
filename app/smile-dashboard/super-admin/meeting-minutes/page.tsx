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
import { Plus, Trash2, RefreshCw, Upload, X, FileText } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function MeetingMinutes() {
  const [loading, setLoading] = useState(true)
  const [minutes, setMinutes] = useState<any[]>([])
  const [newMinutes, setNewMinutes] = useState({
    title: '',
    meeting_date: new Date().toISOString().split('T')[0],
    meeting_type: 'board',
    location: '',
    attendees: '',
    content: '',
    pdf_url: ''
  })

  useEffect(() => {
    fetchMinutes()
  }, [])

  const fetchMinutes = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('meeting_minutes')
        .select('*')
        .order('meeting_date', { ascending: false })

      if (data) setMinutes(data)
    } catch (error) {
      toast.error('Failed to load meeting minutes')
    } finally {
      setLoading(false)
    }
  }

  const addMinutes = async () => {
    if (!newMinutes.title || !newMinutes.meeting_date) {
      toast.error('Title and meeting date are required')
      return
    }

    try {
      const { error } = await supabase
        .from('meeting_minutes')
        .insert({
          ...newMinutes,
          attendees: newMinutes.attendees.split(',').map(a => a.trim()).filter(a => a)
        })

      if (error) throw error
      toast.success('Meeting minutes added')
      setNewMinutes({
        title: '',
        meeting_date: new Date().toISOString().split('T')[0],
        meeting_type: 'board',
        location: '',
        attendees: '',
        content: '',
        pdf_url: ''
      })
      fetchMinutes()
    } catch (error) {
      toast.error('Failed to add meeting minutes')
    }
  }

  const updateMinutes = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('meeting_minutes')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Meeting minutes updated')
      fetchMinutes()
    } catch (error) {
      toast.error('Failed to update meeting minutes')
    }
  }

  const deleteMinutes = async (id: string) => {
    try {
      const { error } = await supabase
        .from('meeting_minutes')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Meeting minutes deleted')
      fetchMinutes()
    } catch (error) {
      toast.error('Failed to delete meeting minutes')
    }
  }

  const handlePdfUpload = async (file: File) => {
    try {
      const url = await uploadImage(file)
      setNewMinutes({ ...newMinutes, pdf_url: url })
      toast.success('PDF uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload PDF')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Meeting Minutes</h2>
          <p className="text-smile-charcoal/60">Manage meeting minutes and records</p>
        </div>
        <Button onClick={fetchMinutes} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Meeting Minutes</CardTitle>
          <CardDescription>Add minutes from a new meeting</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newMinutes.title}
                onChange={(e) => setNewMinutes({ ...newMinutes, title: e.target.value })}
                placeholder="e.g., Board Meeting - January 2026"
              />
            </div>
            <div>
              <Label>Meeting Date</Label>
              <Input
                type="date"
                value={newMinutes.meeting_date}
                onChange={(e) => setNewMinutes({ ...newMinutes, meeting_date: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Meeting Type</Label>
              <select
                value={newMinutes.meeting_type}
                onChange={(e) => setNewMinutes({ ...newMinutes, meeting_type: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="board">Board Meeting</option>
                <option value="staff">Staff Meeting</option>
                <option value="committee">Committee Meeting</option>
                <option value="stakeholder">Stakeholder Meeting</option>
              </select>
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={newMinutes.location}
                onChange={(e) => setNewMinutes({ ...newMinutes, location: e.target.value })}
                placeholder="e.g., Head Office Boardroom"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Attendees (comma-separated)</Label>
              <Input
                value={newMinutes.attendees}
                onChange={(e) => setNewMinutes({ ...newMinutes, attendees: e.target.value })}
                placeholder="e.g., John Doe, Jane Smith, Bob Johnson"
                className="mt-2"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Content</Label>
              <Textarea
                value={newMinutes.content}
                onChange={(e) => setNewMinutes({ ...newMinutes, content: e.target.value })}
                rows={5}
                placeholder="Meeting minutes content..."
              />
            </div>
            <div className="md:col-span-2">
              <Label>PDF Upload</Label>
              <div className="flex items-center gap-4 mt-2">
                <Input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handlePdfUpload(file)
                  }}
                />
                {newMinutes.pdf_url && (
                  <div className="flex items-center gap-2">
                    <a href={newMinutes.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View PDF
                    </a>
                    <button
                      onClick={() => setNewMinutes({ ...newMinutes, pdf_url: '' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addMinutes} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Meeting Minutes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Meeting Minutes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Attendees</TableHead>
                <TableHead>PDF</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {minutes.map((minute) => (
                <TableRow key={minute.id}>
                  <TableCell className="font-medium">{minute.title}</TableCell>
                  <TableCell>{minute.meeting_date}</TableCell>
                  <TableCell>{minute.meeting_type}</TableCell>
                  <TableCell>{minute.location || 'N/A'}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {Array.isArray(minute.attendees) ? minute.attendees.join(', ') : minute.attendees}
                  </TableCell>
                  <TableCell>
                    {minute.pdf_url ? (
                      <a href={minute.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        View
                      </a>
                    ) : (
                      <span className="text-smile-charcoal/40">No PDF</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMinutes(minute.id)}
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
