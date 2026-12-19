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
import { Plus, Trash2, RefreshCw, Users } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function CommunityRecords() {
  const [loading, setLoading] = useState(true)
  const [communities, setCommunities] = useState<any[]>([])
  const [newCommunity, setNewCommunity] = useState({
    community_name: '',
    location: '',
    county: '',
    population: '',
    main_challenges: '',
    ongoing_projects: '',
    contact_person: '',
    contact_phone: '',
    notes: ''
  })

  useEffect(() => {
    fetchCommunities()
  }, [])

  const fetchCommunities = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('community_records')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) setCommunities(data)
    } catch (error) {
      toast.error('Failed to load community records')
    } finally {
      setLoading(false)
    }
  }

  const addCommunity = async () => {
    if (!newCommunity.community_name || !newCommunity.location) {
      toast.error('Community name and location are required')
      return
    }

    try {
      const { error } = await supabase
        .from('community_records')
        .insert({
          ...newCommunity,
          population: newCommunity.population ? parseInt(newCommunity.population) : null,
          main_challenges: newCommunity.main_challenges.split(',').map(c => c.trim()),
          ongoing_projects: newCommunity.ongoing_projects.split(',').map(p => p.trim())
        })

      if (error) throw error
      toast.success('Community record added')
      setNewCommunity({
        community_name: '',
        location: '',
        county: '',
        population: '',
        main_challenges: '',
        ongoing_projects: '',
        contact_person: '',
        contact_phone: '',
        notes: ''
      })
      fetchCommunities()
    } catch (error) {
      toast.error('Failed to add community record')
    }
  }

  const deleteCommunity = async (id: string) => {
    try {
      const { error } = await supabase
        .from('community_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Community record deleted')
      fetchCommunities()
    } catch (error) {
      toast.error('Failed to delete community record')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Community Records</h2>
          <p className="text-smile-charcoal/60">Manage community information</p>
        </div>
        <Button onClick={fetchCommunities} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Community Record</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Community Name</Label>
              <Input value={newCommunity.community_name} onChange={(e) => setNewCommunity({ ...newCommunity, community_name: e.target.value })} />
            </div>
            <div>
              <Label>Location</Label>
              <Input value={newCommunity.location} onChange={(e) => setNewCommunity({ ...newCommunity, location: e.target.value })} />
            </div>
            <div>
              <Label>County</Label>
              <Input value={newCommunity.county} onChange={(e) => setNewCommunity({ ...newCommunity, county: e.target.value })} />
            </div>
            <div>
              <Label>Population</Label>
              <Input type="number" value={newCommunity.population} onChange={(e) => setNewCommunity({ ...newCommunity, population: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label>Main Challenges (comma-separated)</Label>
              <Input value={newCommunity.main_challenges} onChange={(e) => setNewCommunity({ ...newCommunity, main_challenges: e.target.value })} placeholder="e.g., Water, Education, Healthcare" />
            </div>
            <div className="md:col-span-2">
              <Label>Ongoing Projects (comma-separated)</Label>
              <Input value={newCommunity.ongoing_projects} onChange={(e) => setNewCommunity({ ...newCommunity, ongoing_projects: e.target.value })} placeholder="e.g., School Feeding, Health Clinic" />
            </div>
            <div>
              <Label>Contact Person</Label>
              <Input value={newCommunity.contact_person} onChange={(e) => setNewCommunity({ ...newCommunity, contact_person: e.target.value })} />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input value={newCommunity.contact_phone} onChange={(e) => setNewCommunity({ ...newCommunity, contact_phone: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Button onClick={addCommunity} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Community Record
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Community Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Community</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>County</TableHead>
                <TableHead>Population</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {communities.map((community) => (
                <TableRow key={community.id}>
                  <TableCell className="font-medium">{community.community_name}</TableCell>
                  <TableCell>{community.location}</TableCell>
                  <TableCell>{community.county}</TableCell>
                  <TableCell>{community.population || 'N/A'}</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteCommunity(community.id)}>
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
