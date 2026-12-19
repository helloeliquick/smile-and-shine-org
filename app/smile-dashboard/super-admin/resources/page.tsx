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

export default function Resources() {
  const [loading, setLoading] = useState(true)
  const [resources, setResources] = useState<any[]>([])
  const [newResource, setNewResource] = useState({
    title: '',
    type: 'publication',
    description: '',
    pdf_url: '',
    year: '',
    category: ''
  })

  useEffect(() => {
    fetchResources()
  }, [])

  const fetchResources = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('resources')
        .select('*')
        .order('year', { ascending: false })

      if (data) setResources(data)
    } catch (error) {
      toast.error('Failed to load resources')
    } finally {
      setLoading(false)
    }
  }

  const addResource = async () => {
    if (!newResource.title || !newResource.type) {
      toast.error('Title and type are required')
      return
    }

    try {
      const { error } = await supabase
        .from('resources')
        .insert(newResource)

      if (error) throw error
      toast.success('Resource added')
      setNewResource({
        title: '',
        type: 'publication',
        description: '',
        pdf_url: '',
        year: '',
        category: ''
      })
      fetchResources()
    } catch (error) {
      toast.error('Failed to add resource')
    }
  }

  const deleteResource = async (id: string) => {
    try {
      const { error } = await supabase
        .from('resources')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Resource deleted')
      fetchResources()
    } catch (error) {
      toast.error('Failed to delete resource')
    }
  }

  const handlePdfUpload = async (file: File) => {
    try {
      const url = await uploadImage(file)
      setNewResource({ ...newResource, pdf_url: url })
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
          <h2 className="text-2xl font-bold">Resources</h2>
          <p className="text-smile-charcoal/60">Manage publications, annual reports, and resources</p>
        </div>
        <Button onClick={fetchResources} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Resource</CardTitle>
          <CardDescription>Add a new publication or report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newResource.title}
                onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                placeholder="e.g., Annual Report 2025"
              />
            </div>
            <div>
              <Label>Type</Label>
              <select
                value={newResource.type}
                onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="publication">Publication</option>
                <option value="annual_report">Annual Report</option>
                <option value="research">Research Paper</option>
                <option value="policy_document">Policy Document</option>
                <option value="guide">Guide/Manual</option>
              </select>
            </div>
            <div>
              <Label>Category</Label>
              <Input
                value={newResource.category}
                onChange={(e) => setNewResource({ ...newResource, category: e.target.value })}
                placeholder="e.g., Health, Education, Finance"
              />
            </div>
            <div>
              <Label>Year</Label>
              <Input
                type="number"
                value={newResource.year}
                onChange={(e) => setNewResource({ ...newResource, year: e.target.value })}
                placeholder="e.g., 2025"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={newResource.description}
                onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                rows={3}
                placeholder="Brief description..."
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
                {newResource.pdf_url && (
                  <div className="flex items-center gap-2">
                    <a href={newResource.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      View PDF
                    </a>
                    <button
                      onClick={() => setNewResource({ ...newResource, pdf_url: '' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addResource} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Resource
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>PDF</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resources.map((resource) => (
                <TableRow key={resource.id}>
                  <TableCell className="font-medium">{resource.title}</TableCell>
                  <TableCell>{resource.type.replace('_', ' ')}</TableCell>
                  <TableCell>{resource.category || 'N/A'}</TableCell>
                  <TableCell>{resource.year || 'N/A'}</TableCell>
                  <TableCell>
                    {resource.pdf_url ? (
                      <a href={resource.pdf_url} target="_blank" rel="noopener noreferrer" className="text-smile-purple hover:underline flex items-center gap-1">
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
                      onClick={() => deleteResource(resource.id)}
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
