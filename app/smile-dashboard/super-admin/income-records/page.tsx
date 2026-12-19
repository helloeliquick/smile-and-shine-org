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
import { Plus, Trash2, RefreshCw, DollarSign } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function IncomeRecords() {
  const [loading, setLoading] = useState(true)
  const [income, setIncome] = useState<any[]>([])
  const [newIncome, setNewIncome] = useState({
    source: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: 'donation'
  })

  useEffect(() => {
    fetchIncome()
  }, [])

  const fetchIncome = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('income_records')
        .select('*')
        .order('date', { ascending: false })

      if (data) setIncome(data)
    } catch (error) {
      toast.error('Failed to load income records')
    } finally {
      setLoading(false)
    }
  }

  const addIncome = async () => {
    if (!newIncome.source || !newIncome.amount || !newIncome.date) {
      toast.error('Source, amount, and date are required')
      return
    }

    try {
      const { error } = await supabase
        .from('income_records')
        .insert({
          ...newIncome,
          amount: parseFloat(newIncome.amount)
        })

      if (error) throw error
      toast.success('Income record added')
      setNewIncome({
        source: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        category: 'donation'
      })
      fetchIncome()
    } catch (error) {
      toast.error('Failed to add income record')
    }
  }

  const deleteIncome = async (id: string) => {
    try {
      const { error } = await supabase
        .from('income_records')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Income record deleted')
      fetchIncome()
    } catch (error) {
      toast.error('Failed to delete income record')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Income Records</h2>
          <p className="text-smile-charcoal/60">Track all income sources</p>
        </div>
        <Button onClick={fetchIncome} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Income Record</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Source</Label>
              <Input
                value={newIncome.source}
                onChange={(e) => setNewIncome({ ...newIncome, source: e.target.value })}
                placeholder="e.g., Individual Donation, Grant"
              />
            </div>
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                value={newIncome.amount}
                onChange={(e) => setNewIncome({ ...newIncome, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={newIncome.date}
                onChange={(e) => setNewIncome({ ...newIncome, date: e.target.value })}
              />
            </div>
            <div>
              <Label>Category</Label>
              <select
                value={newIncome.category}
                onChange={(e) => setNewIncome({ ...newIncome, category: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="donation">Donation</option>
                <option value="grant">Grant</option>
                <option value="fundraising">Fundraising</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={newIncome.description}
                onChange={(e) => setNewIncome({ ...newIncome, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="md:col-span-2">
              <Button onClick={addIncome} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Income Record
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Income History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {income.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.source}</TableCell>
                  <TableCell>${parseFloat(record.amount).toLocaleString()}</TableCell>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>{record.category}</TableCell>
                  <TableCell className="max-w-xs truncate">{record.description}</TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteIncome(record.id)}>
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
