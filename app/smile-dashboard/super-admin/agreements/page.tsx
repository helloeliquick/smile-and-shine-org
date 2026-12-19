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

export default function Agreements() {
  const [loading, setLoading] = useState(true)
  const [agreements, setAgreements] = useState<any[]>([])
  const [newAgreement, setNewAgreement] = useState({
    title: '',
    partner_name: '',
    agreement_type: 'Partnership',
    pdf_url: '',
    start_date: '',
    end_date: '',
    status: 'active',
    notes: ''
  })

  useEffect(() => {
    fetchAgreements()
  }, [])

  const fetchAgreements = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('agreements')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setAgreements(data)
    } catch (error) {
      toast.error('Failed to load agreements')
    } finally {
      setLoading(false)
    }
  }

  const addAgreement = async () => {
    if (!newAgreement.title || !newAgreement.partner_name || !newAgreement.pdf_url) {
      toast.error('Title, partner name, and PDF are required')
      return
    }

    try {
      const { error } = await supabase
        .from('agreements')
        .insert(newAgreement)

      if (error) throw error
      toast.success('Agreement added')
      setNewAgreement({
        title: '',
        partner_name: '',
        agreement_type: 'Partnership',
        pdf_url: '',
        start_date: '',
        end_date: '',
        status: 'active',
        notes: ''
      })
      fetchAgreements()
    } catch (error) {
      toast.error('Failed to add agreement')
    }
  }

  const updateAgreement = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('agreements')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Agreement updated')
      fetchAgreements()
    } catch (error) {
      toast.error('Failed to update agreement')
    }
  }

  const deleteAgreement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('agreements')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Agreement deleted')
      fetchAgreements()
    } catch (error) {
      toast.error('Failed to delete agreement')
    }
  }

  const handlePdfUpload = async (file: File) => {
    try {
      const url = await uploadImage(file)
      setNewAgreement({ ...newAgreement, pdf_url: url })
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
          <h2 className="text-2xl font-bold">Agreements</h2>
          <p className="text-smile-charcoal/60">Manage partnerships, MOUs, and contracts</p>
        </div>
        <Button onClick={fetchAgreements} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Agreement</CardTitle>
          <CardDescription>Add a new partnership or agreement</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newAgreement.title}
                onChange={(e) => setNewAgreement({ ...newAgreement, title: e.target.value })}
                placeholder="e.g., Partnership with ABC Organization"
              />
            </div>
            <div>
              <Label>Partner Name</Label>
              <Input
                value={newAgreement.partner_name}
                onChange={(e) => setNewAgreement({ ...newAgreement, partner_name: e.target.value })}
                placeholder="e.g., ABC Organization"
              />
            </div>
            <div>
              <Label>Agreement Type</Label>
              <select
                value={newAgreement.agreement_type}
                onChange={(e) => setNewAgreement({ ...newAgreement, agreement_type: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="Partnership">Partnership</option>
                <option value="MOU">MOU</option>
                <option value="Contract">Contract</option>
                <option value="Grant">Grant</option>
              </select>
            </div>
            <div>
              <Label>Status</Label>
              <select
                value={newAgreement.status}
                onChange={(e) => setNewAgreement({ ...newAgreement, status: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={newAgreement.start_date}
                onChange={(e) => setNewAgreement({ ...newAgreement, start_date: e.target.value })}
                className="mt-2"
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={newAgreement.end_date}
                onChange={(e) => setNewAgreement({ ...newAgreement, end_date: e.target.value })}
                className="mt-2"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Notes</Label>
              <Textarea
                value={newAgreement.notes}
                onChange={(e) => setNewAgreement({ ...newAgreement, notes: e.target.value })}
                rows={2}
                placeholder="Additional notes..."
              />
            </div>
            <div className="md:col-span-2">
              <Label>PDF Upload (Required)</Label>
              <div className="flex items-center gap-4 mt-2">
                <Input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handlePdfUpload(file)
                  }}
                />
                {newAgreement.pdf_url && (
                  <div className="flex items-center gap-2">
                    <a href={newAgreement.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View PDF
                    </a>
                    <button
                      onClick={() => setNewAgreement({ ...newAgreement, pdf_url: '' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addAgreement} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Agreement
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Agreements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>PDF</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agreements.map((agreement) => (
                <TableRow key={agreement.id}>
                  <TableCell className="font-medium">{agreement.title}</TableCell>
                  <TableCell>{agreement.partner_name}</TableCell>
                  <TableCell>{agreement.agreement_type}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      agreement.status === 'active' ? 'bg-green-100 text-green-800' :
                      agreement.status === 'expired' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {agreement.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    {agreement.start_date && agreement.end_date
                      ? `${agreement.start_date} - ${agreement.end_date}`
                      : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <a href={agreement.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View
                    </a>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteAgreement(agreement.id)}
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
