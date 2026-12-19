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
import { Plus, Trash2, RefreshCw } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function ExpenditureRecords() {
  const [loading, setLoading] = useState(true)
  const [expenditure, setExpenditure] = useState<any[]>([])
  const [newExpenditure, setNewExpenditure] = useState({
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'program',
    project_id: ''
  })

  useEffect(() => {
    fetchExpenditure()
  }, [])

  const fetchExpenditure = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('expenditure_records')
        .select('*')
        .order('date', { ascending: false })

      if (data) setExpenditure(data)
    } catch (error) {
      toast.error('Failed to load expenditure records')
    } finally {
      setLoading(false)
    }
  }

  const addExpenditure = async () => {
    if (!newExpenditure.description || !newExpenditure.amount || !newExpenditure.date) {
      toast.error('Description, amount, and date are required')
      return
    }

    try {
      const { error } = await supabase
        .from('expenditure_records')
        .insert({
          ...newExpenditure,
          amount: parseFloat(newExpenditure.amount)
        })

      if (error) throw error
      toast.success('Expenditure record added')
      setNewExpenditure({
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: 'program',
        project_id: ''
      })
      fetchExpenditure()
    } catch (error) {
      toast.error('Failed to add expenditure record')
    }
  }

  const deleteExpenditure = async (id: string) => {
    try {
      const { error } = await supabase
        .from('expenditure_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Expenditure record deleted')
      fetchExpenditure()
    } catch (error) {
      toast.error('Failed to delete expenditure record')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Expenditure Records</h2>
          <p className="text-smile-charcoal/60">Track all expenses</p>
        </div>
        <Button onClick={fetchExpenditure} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Expenditure Record</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Description</Label>
              <Input
                value={newExpenditure.description}
                onChange={(e) => setNewExpenditure({ ...newExpenditure, description: e.target.value })}
                placeholder="e.g., Office supplies rent"
              />
            </div>
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                value={newExpenditure.amount}
                onChange={(e) => setNewExpenditure({ ...newExpenditure, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={newExpenditure.date}
                onChange={(e) => setNewExpenditure({ ...newExpenditure, date: e.target.value })}
              />
            </div>
            <div>
              <Label>Category</Label>
              <select
                value={newExpenditure.category}
                onChange={(e) => setNewExpenditure({ ...newExpenditure, category: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="program">Program</option>
                <option value="administrative">Administrative</option>
                <option value="operations">Operations</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addExpenditure} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Expenditure Record
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expenditure History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenditure.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.description}</TableCell>
                  <TableCell>${parseFloat(record.amount).toLocaleString()}</TableCell>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>{record.category}</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteExpenditure(record.id)}>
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
