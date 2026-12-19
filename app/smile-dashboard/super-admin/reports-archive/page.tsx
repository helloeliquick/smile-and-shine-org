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
import { Plus, Trash2, RefreshCw, Upload, X, FileText, Check, X as XIcon } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'
import { useSmileAuth } from '@/contexts/SmileAuthContext'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Reports() {
  const { profile } = useSmileAuth()
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState<any[]>([])
  const [newReport, setNewReport] = useState({
    title: '',
    report_type: 'activity',
    content: '',
    pdf_url: '',
    report_date: new Date().toISOString().split('T')[0]
  })
  const [reviewNotes, setReviewNotes] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('reports')
        .select('*, profiles(full_name)')
        .order('created_at', { ascending: false })

      if (data) setReports(data)
    } catch (error) {
      toast.error('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const addReport = async () => {
    if (!newReport.title || !newReport.report_type) {
      toast.error('Title and report type are required')
      return
    }

    try {
      const { error } = await supabase
        .from('reports')
        .insert({
          ...newReport,
          submitted_by: profile?.id
        })

      if (error) throw error
      toast.success('Report submitted')
      setNewReport({
        title: '',
        report_type: 'activity',
        content: '',
        pdf_url: '',
        report_date: new Date().toISOString().split('T')[0]
      })
      fetchReports()
    } catch (error) {
      toast.error('Failed to submit report')
    }
  }

  const reviewReport = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status,
          reviewed_by: profile?.id,
          reviewed_at: new Date().toISOString(),
          review_notes: reviewNotes[id] || null
        })
        .eq('id', id)

      if (error) throw error
      toast.success(`Report ${status}`)
      setReviewNotes({ ...reviewNotes, [id]: '' })
      fetchReports()
    } catch (error) {
      toast.error('Failed to review report')
    }
  }

  const deleteReport = async (id: string) => {
    try {
      const { error } = await supabase
        .from('reports')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Report deleted')
      fetchReports()
    } catch (error) {
      toast.error('Failed to delete report')
    }
  }

  const handlePdfUpload = async (file: File) => {
    try {
      const url = await uploadImage(file)
      setNewReport({ ...newReport, pdf_url: url })
      toast.success('PDF uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload PDF')
    }
  }

  const isSuperAdmin = profile?.role === 'super_admin'

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Reports</h2>
          <p className="text-smile-charcoal/60">Manage organization reports</p>
        </div>
        <Button onClick={fetchReports} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submit New Report</CardTitle>
          <CardDescription>Submit a new report for review</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newReport.title}
                onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                placeholder="e.g., Monthly Activity Report"
              />
            </div>
            <div>
              <Label>Report Type</Label>
              <select
                value={newReport.report_type}
                onChange={(e) => setNewReport({ ...newReport, report_type: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="activity">Activity Report</option>
                <option value="monthly">Monthly Report</option>
                <option value="quarterly">Quarterly Report</option>
                <option value="annual">Annual Report</option>
                <option value="project">Project Report</option>
              </select>
            </div>
            <div>
              <Label>Report Date</Label>
              <Input
                type="date"
                value={newReport.report_date}
                onChange={(e) => setNewReport({ ...newReport, report_date: e.target.value })}
                className="mt-2"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Content</Label>
              <Textarea
                value={newReport.content}
                onChange={(e) => setNewReport({ ...newReport, content: e.target.value })}
                rows={5}
                placeholder="Report content..."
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
                {newReport.pdf_url && (
                  <div className="flex items-center gap-2">
                    <a href={newReport.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View PDF
                    </a>
                    <button
                      onClick={() => setNewReport({ ...newReport, pdf_url: '' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addReport} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Submit Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Submitted By</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>PDF</TableHead>
                {isSuperAdmin && <TableHead>Review</TableHead>}
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">{report.title}</TableCell>
                  <TableCell>{report.report_type}</TableCell>
                  <TableCell>{report.profiles?.full_name || 'Unknown'}</TableCell>
                  <TableCell>{report.report_date}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      report.status === 'approved' ? 'bg-green-100 text-green-800' :
                      report.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {report.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    {report.pdf_url ? (
                      <a href={report.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        View
                      </a>
                    ) : (
                      <span className="text-smile-charcoal/40">No PDF</span>
                    )}
                  </TableCell>
                  {isSuperAdmin && (
                    <TableCell>
                      {report.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="Review notes"
                            value={reviewNotes[report.id] || ''}
                            onChange={(e) => setReviewNotes({ ...reviewNotes, [report.id]: e.target.value })}
                            className="w-32"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reviewReport(report.id, 'approved')}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => reviewReport(report.id, 'rejected')}
                          >
                            <XIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      {report.status !== 'pending' && (
                        <span className="text-sm text-smile-charcoal/60">
                          {report.review_notes || 'Reviewed'}
                        </span>
                      )}
                    </TableCell>
                  )}
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteReport(report.id)}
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
