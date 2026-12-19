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

export default function ProjectBudgets() {
  const [loading, setLoading] = useState(true)
  const [budgets, setBudgets] = useState<any[]>([])
  const [newBudget, setNewBudget] = useState({
    project_name: '',
    total_budget: '',
    spent_amount: '0',
    fiscal_year: new Date().getFullYear().toString(),
    status: 'active'
  })

  useEffect(() => {
    fetchBudgets()
  }, [])

  const fetchBudgets = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('project_budgets')
        .select('*')
        .order('fiscal_year', { ascending: false })

      if (data) setBudgets(data)
    } catch (error) {
      toast.error('Failed to load project budgets')
    } finally {
      setLoading(false)
    }
  }

  const addBudget = async () => {
    if (!newBudget.project_name || !newBudget.total_budget || !newBudget.fiscal_year) {
      toast.error('Project name, total budget, and fiscal year are required')
      return
    }

    try {
      const { error } = await supabase
        .from('project_budgets')
        .insert({
          ...newBudget,
          total_budget: parseFloat(newBudget.total_budget),
          spent_amount: parseFloat(newBudget.spent_amount)
        })

      if (error) throw error
      toast.success('Project budget added')
      setNewBudget({
        project_name: '',
        total_budget: '',
        spent_amount: '0',
        fiscal_year: new Date().getFullYear().toString(),
        status: 'active'
      })
      fetchBudgets()
    } catch (error) {
      toast.error('Failed to add project budget')
    }
  }

  const updateBudget = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('project_budgets')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      toast.success('Budget updated')
      fetchBudgets()
    } catch (error) {
      toast.error('Failed to update budget')
    }
  }

  const deleteBudget = async (id: string) => {
    try {
      const { error } = await supabase
        .from('project_budgets')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Budget deleted')
      fetchBudgets()
    } catch (error) {
      toast.error('Failed to delete budget')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Project Budgets</h2>
          <p className="text-smile-charcoal/60">Manage project budgets and spending</p>
        </div>
        <Button onClick={fetchBudgets} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Project Budget</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Project Name</Label>
              <Input
                value={newBudget.project_name}
                onChange={(e) => setNewBudget({ ...newBudget, project_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Total Budget</Label>
              <Input
                type="number"
                value={newBudget.total_budget}
                onChange={(e) => setNewBudget({ ...newBudget, total_budget: e.target.value })}
              />
            </div>
            <div>
              <Label>Spent Amount</Label>
              <Input
                type="number"
                value={newBudget.spent_amount}
                onChange={(e) => setNewBudget({ ...newBudget, spent_amount: e.target.value })}
              />
            </div>
            <div>
              <Label>Fiscal Year</Label>
              <Input
                type="number"
                value={newBudget.fiscal_year}
                onChange={(e) => setNewBudget({ ...newBudget, fiscal_year: e.target.value })}
              />
            </div>
            <div>
              <Label>Status</Label>
              <select
                value={newBudget.status}
                onChange={(e) => setNewBudget({ ...newBudget, status: e.target.value })}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              >
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button onClick={addBudget} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Budget
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Project Budgets</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Total Budget</TableHead>
                <TableHead>Spent</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Fiscal Year</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {budgets.map((budget) => (
                <TableRow key={budget.id}>
                  <TableCell className="font-medium">{budget.project_name}</TableCell>
                  <TableCell>${parseFloat(budget.total_budget).toLocaleString()}</TableCell>
                  <TableCell>${parseFloat(budget.spent_amount).toLocaleString()}</TableCell>
                  <TableCell>${(parseFloat(budget.total_budget) - parseFloat(budget.spent_amount)).toLocaleString()}</TableCell>
                  <TableCell>{budget.fiscal_year}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      budget.status === 'active' ? 'bg-green-100 text-green-800' :
                      budget.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {budget.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => deleteBudget(budget.id)}>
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
