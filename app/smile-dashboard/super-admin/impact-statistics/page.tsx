'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

export default function ImpactStatistics() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any[]>([])
  const [newStat, setNewStat] = useState({
    label: '',
    value: '',
    icon: '',
    category: '',
    display_order: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('impact_statistics')
        .select('*')
        .order('display_order')

      if (data) setStats(data)
    } catch (error) {
      toast.error('Failed to load impact statistics')
    } finally {
      setLoading(false)
    }
  }

  const addStat = async () => {
    if (!newStat.label || !newStat.value) {
      toast.error('Label and value are required')
      return
    }

    try {
      const { error } = await supabase
        .from('impact_statistics')
        .insert({
          ...newStat,
          display_order: stats.length
        })

      if (error) throw error
      toast.success('Impact statistic added')
      setNewStat({ label: '', value: '', icon: '', category: '', display_order: 0 })
      fetchStats()
    } catch (error) {
      toast.error('Failed to add statistic')
    }
  }

  const updateStat = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('impact_statistics')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Statistic updated')
      fetchStats()
    } catch (error) {
      toast.error('Failed to update statistic')
    }
  }

  const deleteStat = async (id: string) => {
    try {
      const { error } = await supabase
        .from('impact_statistics')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Statistic deleted')
      fetchStats()
    } catch (error) {
      toast.error('Failed to delete statistic')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Impact Statistics</h2>
          <p className="text-smile-charcoal/60">Manage impact statistics displayed on the website</p>
        </div>
        <Button onClick={fetchStats} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Add New Stat */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Impact Statistic</CardTitle>
          <CardDescription>Add a new impact statistic to display on the website</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label>Label</Label>
              <Input
                value={newStat.label}
                onChange={(e) => setNewStat({ ...newStat, label: e.target.value })}
                placeholder="e.g., Girls Reached"
              />
            </div>
            <div>
              <Label>Value</Label>
              <Input
                value={newStat.value}
                onChange={(e) => setNewStat({ ...newStat, value: e.target.value })}
                placeholder="e.g., 5,000"
              />
            </div>
            <div>
              <Label>Icon (emoji)</Label>
              <Input
                value={newStat.icon}
                onChange={(e) => setNewStat({ ...newStat, icon: e.target.value })}
                placeholder="e.g., 👩"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Input
                value={newStat.category}
                onChange={(e) => setNewStat({ ...newStat, category: e.target.value })}
                placeholder="e.g., Health"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addStat} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Stat
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Label</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Icon</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.map((stat) => (
                <TableRow key={stat.id}>
                  <TableCell>
                    <Input
                      value={stat.label}
                      onChange={(e) => updateStat(stat.id, { label: e.target.value })}
                      className="w-48"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={stat.value}
                      onChange={(e) => updateStat(stat.id, { value: e.target.value })}
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={stat.icon || ''}
                      onChange={(e) => updateStat(stat.id, { icon: e.target.value })}
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={stat.category || ''}
                      onChange={(e) => updateStat(stat.id, { category: e.target.value })}
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={stat.display_order}
                      onChange={(e) => updateStat(stat.id, { display_order: parseInt(e.target.value) })}
                      className="w-16"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteStat(stat.id)}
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
