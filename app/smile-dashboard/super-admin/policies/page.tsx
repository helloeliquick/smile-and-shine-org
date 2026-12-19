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
import { Plus, Trash2, RefreshCw, Upload, X, FileText } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Policies() {
  const [loading, setLoading] = useState(true)
  const [policies, setPolicies] = useState<any[]>([])
  const [newPolicy, setNewPolicy] = useState({
    title: '',
    category: '',
    content: '',
    pdf_url: '',
    is_active: true,
    display_order: 0
  })

  useEffect(() => {
    fetchPolicies()
  }, [])

  const fetchPolicies = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('policies')
        .select('*')
        .order('display_order')

      if (data) setPolicies(data)
    } catch (error) {
      toast.error('Failed to load policies')
    } finally {
      setLoading(false)
    }
  }

  const addPolicy = async () => {
    if (!newPolicy.title || !newPolicy.category) {
      toast.error('Title and category are required')
      return
    }

    try {
      const { error } = await supabase
        .from('policies')
        .insert({
          ...newPolicy,
          display_order: policies.length
        })

      if (error) throw error
      toast.success('Policy added')
      setNewPolicy({
        title: '',
        category: '',
        content: '',
        pdf_url: '',
        is_active: true,
        display_order: 0
      })
      fetchPolicies()
    } catch (error) {
      toast.error('Failed to add policy')
    }
  }

  const updatePolicy = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('policies')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Policy updated')
      fetchPolicies()
    } catch (error) {
      toast.error('Failed to update policy')
    }
  }

  const deletePolicy = async (id: string) => {
    try {
      const { error } = await supabase
        .from('policies')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Policy deleted')
      fetchPolicies()
    } catch (error) {
      toast.error('Failed to delete policy')
    }
  }

  const handlePdfUpload = async (file: File, policyId?: string) => {
    try {
      const url = await uploadImage(file)
      if (policyId) {
        await updatePolicy(policyId, { pdf_url: url })
      } else {
        setNewPolicy({ ...newPolicy, pdf_url: url })
      }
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
          <h2 className="text-2xl font-bold">Policies</h2>
          <p className="text-smile-charcoal/60">Manage organization policies</p>
        </div>
        <Button onClick={fetchPolicies} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Policy</CardTitle>
          <CardDescription>Add a new policy to the organization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newPolicy.title}
                onChange={(e) => setNewPolicy({ ...newPolicy, title: e.target.value })}
                placeholder="e.g., Safeguarding Policy"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Input
                value={newPolicy.category}
                onChange={(e) => setNewPolicy({ ...newPolicy, category: e.target.value })}
                placeholder="e.g., Safeguarding, HR, Finance"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Content</Label>
              <Textarea
                value={newPolicy.content}
                onChange={(e) => setNewPolicy({ ...newPolicy, content: e.target.value })}
                rows={5}
                placeholder="Policy content..."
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
                {newPolicy.pdf_url && (
                  <div className="flex items-center gap-2">
                    <a href={newPolicy.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View PDF
                    </a>
                    <button
                      onClick={() => setNewPolicy({ ...newPolicy, pdf_url: '' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2 flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={newPolicy.is_active}
                  onCheckedChange={(checked) => setNewPolicy({ ...newPolicy, is_active: checked })}
                />
                <Label>Active</Label>
              </div>
              <Button onClick={addPolicy} className="ml-auto">
                <Plus className="w-4 h-4 mr-2" />
                Add Policy
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Policies</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>PDF</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {policies.map((policy) => (
                <TableRow key={policy.id}>
                  <TableCell className="font-medium">{policy.title}</TableCell>
                  <TableCell>{policy.category}</TableCell>
                  <TableCell>
                    {policy.pdf_url ? (
                      <a href={policy.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        View
                      </a>
                    ) : (
                      <span className="text-smile-charcoal/40">No PDF</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={policy.is_active}
                      onCheckedChange={(checked) => updatePolicy(policy.id, { is_active: checked })}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={policy.display_order}
                      onChange={(e) => updatePolicy(policy.id, { display_order: parseInt(e.target.value) })}
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deletePolicy(policy.id)}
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
