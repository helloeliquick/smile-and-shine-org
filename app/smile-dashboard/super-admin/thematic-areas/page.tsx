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
import { Plus, Trash2, RefreshCw, Upload, X } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/upload'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// SQL to run in Supabase SQL Editor for all new tables:
/*
-- Content pages table for policies
CREATE TABLE IF NOT EXISTS content_pages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE content_pages DISABLE ROW LEVEL SECURITY;

-- Annual reports table
CREATE TABLE IF NOT EXISTS annual_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  year INTEGER NOT NULL,
  description TEXT,
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE annual_reports DISABLE ROW LEVEL SECURITY;

-- Publications table
CREATE TABLE IF NOT EXISTS publications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT,
  published_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE publications DISABLE ROW LEVEL SECURITY;

-- News table
CREATE TABLE IF NOT EXISTS news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  category TEXT,
  image_url TEXT,
  published_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE news DISABLE ROW LEVEL SECURITY;
*/

export default function ThematicAreas() {
  const [loading, setLoading] = useState(true)
  const [areas, setAreas] = useState<any[]>([])
  const [newArea, setNewArea] = useState({
    title: '',
    description: '',
    image_url: '',
    display_order: 0,
    is_active: true
  })
  const [uploadingImage, setUploadingImage] = useState<string | null>(null)

  useEffect(() => {
    fetchAreas()
  }, [])

  const fetchAreas = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('thematic_areas')
        .select('*')
        .order('display_order')

      if (data) setAreas(data)
    } catch (error) {
      toast.error('Failed to load thematic areas')
    } finally {
      setLoading(false)
    }
  }

  const addArea = async () => {
    if (!newArea.title) {
      toast.error('Title is required')
      return
    }

    try {
      console.log('Adding thematic area:', newArea)
      const { error, data } = await supabase
        .from('thematic_areas')
        .insert({
          title: newArea.title,
          description: newArea.description,
          image_url: newArea.image_url,
          display_order: areas.length,
          is_active: newArea.is_active
        })
        .select()

      console.log('Insert result:', { error, data })

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }
      toast.success('Thematic area added')
      setNewArea({
        title: '',
        description: '',
        image_url: '',
        display_order: 0,
        is_active: true
      })
      fetchAreas()
    } catch (error: any) {
      console.error('Add error:', error)
      toast.error(`Failed to add: ${error.message || 'Unknown error'}`)
    }
  }

  const updateArea = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('thematic_areas')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Thematic area updated')
      fetchAreas()
    } catch (error) {
      toast.error('Failed to update thematic area')
    }
  }

  const deleteArea = async (id: string) => {
    try {
      const { error } = await supabase
        .from('thematic_areas')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Thematic area deleted')
      fetchAreas()
    } catch (error) {
      toast.error('Failed to delete thematic area')
    }
  }

  const handleImageUpload = async (file: File, areaId?: string) => {
    try {
      setUploadingImage(areaId || 'new')
      const url = await uploadImage(file)
      
      if (areaId) {
        // Update existing area
        const oldArea = areas.find(a => a.id === areaId)
        if (oldArea?.image_url) {
          await deleteImage(oldArea.image_url)
        }
        await updateArea(areaId, { image_url: url })
      } else {
        // Set for new area
        setNewArea({ ...newArea, image_url: url })
      }
      toast.success('Image uploaded successfully')
    } catch (error) {
      toast.error('Failed to upload image')
    } finally {
      setUploadingImage(null)
    }
  }

  const handleImageDelete = async (areaId: string) => {
    const area = areas.find(a => a.id === areaId)
    if (area?.image_url) {
      try {
        await deleteImage(area.image_url)
        await updateArea(areaId, { image_url: '' })
        toast.success('Image deleted successfully')
      } catch (error) {
        toast.error('Failed to delete image')
      }
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Thematic Areas</h2>
          <p className="text-smile-charcoal/60">Manage organization's thematic areas</p>
        </div>
        <Button onClick={fetchAreas} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Area */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Thematic Area</CardTitle>
          <CardDescription>Add a new thematic area to the organization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Title</Label>
              <Input
                value={newArea.title}
                onChange={(e) => setNewArea({ ...newArea, title: e.target.value })}
                placeholder="e.g., Health"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={newArea.description}
                onChange={(e) => setNewArea({ ...newArea, description: e.target.value })}
                rows={3}
                placeholder="Brief description..."
              />
            </div>
            <div className="md:col-span-2">
              <Label>Image</Label>
              <div className="flex items-center gap-4">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImageUpload(file)
                  }}
                  disabled={uploadingImage === 'new'}
                />
                {newArea.image_url && (
                  <div className="relative">
                    <img src={newArea.image_url} alt="Preview" className="h-16 w-16 object-cover rounded" />
                    <button
                      onClick={() => setNewArea({ ...newArea, image_url: '' })}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="md:col-span-2 flex items-end">
              <Button onClick={addArea} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Thematic Area
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Areas */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Thematic Areas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {areas.map((area) => (
                <TableRow key={area.id}>
                  <TableCell>
                    <div className="relative">
                      {area.image_url ? (
                        <img src={area.image_url} alt={area.title} className="h-12 w-12 object-cover rounded" />
                      ) : (
                        <div className="h-12 w-12 bg-smile-lavender rounded flex items-center justify-center text-smile-charcoal/40">
                          <Upload className="w-5 h-5" />
                        </div>
                      )}
                      <div className="absolute -top-1 -right-1 flex gap-1">
                        <label className="cursor-pointer bg-smile-green text-white rounded-full p-1 hover:bg-smile-green/80">
                          <Upload className="w-3 h-3" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) handleImageUpload(file, area.id)
                            }}
                            disabled={uploadingImage === area.id}
                          />
                        </label>
                        {area.image_url && (
                          <button
                            onClick={() => handleImageDelete(area.id)}
                            className="bg-red-500 text-white rounded-full p-1 hover:bg-red-500/80"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{area.title}</TableCell>
                  <TableCell className="max-w-xs truncate">{area.description}</TableCell>
                  <TableCell>
                    <Switch
                      checked={area.is_active}
                      onCheckedChange={(checked) => updateArea(area.id, { is_active: checked })}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={area.display_order}
                      onChange={(e) => updateArea(area.id, { display_order: parseInt(e.target.value) })}
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteArea(area.id)}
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
