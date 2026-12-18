'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { Plus, Trash2, RefreshCw, Upload } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AnnualReportsPage() {
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState<any[]>([])
  const [newReport, setNewReport] = useState({
    year: new Date().getFullYear(),
    description: '',
    file_url: ''
  })

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    setLoading(true)
    try {
      const { data } = await supabase.from('annual_reports').select('*').order('year', { ascending: false })
      if (data) setReports(data)
    } catch (error) {
      toast.error('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const addReport = async () => {
    try {
      const { error } = await supabase.from('annual_reports').insert(newReport)
      if (error) throw error
      toast.success('Report added')
      setNewReport({ year: new Date().getFullYear(), description: '', file_url: '' })
      fetchReports()
    } catch (error) {
      toast.error('Failed to add report')
    }
  }

  const deleteReport = async (id: string) => {
    try {
      await supabase.from('annual_reports').delete().eq('id', id)
      toast.success('Report deleted')
      fetchReports()
    } catch (error) {
      toast.error('Failed to delete report')
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Annual Reports</h2>
          <p className="text-smile-charcoal/60">Manage annual reports</p>
        </div>
        <Button onClick={fetchReports} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Annual Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Year</Label>
              <Input type="number" value={newReport.year} onChange={(e) => setNewReport({ ...newReport, year: parseInt(e.target.value) })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={newReport.description} onChange={(e) => setNewReport({ ...newReport, description: e.target.value })} rows={3} />
            </div>
            <Button onClick={addReport}>
              <Plus className="w-4 h-4 mr-2" />
              Add Report
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <p className="text-smile-charcoal/60">No reports yet</p>
          ) : (
            reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border-b">
                <div>
                  <p className="font-semibold">{report.year} Annual Report</p>
                  <p className="text-sm text-smile-charcoal/60">{report.description}</p>
                </div>
                <Button onClick={() => deleteReport(report.id)} variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
