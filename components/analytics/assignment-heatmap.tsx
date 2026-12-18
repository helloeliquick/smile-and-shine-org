'use client'

import { useState, useEffect } from 'react'
import { Heatmap } from './heatmap'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface AssignmentData {
  date: string
  value: number
  subject: string
  status: 'completed' | 'pending' | 'overdue' | 'submitted'
}

export function AssignmentHeatmap() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month')
  const [data, setData] = useState<AssignmentData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssignmentData()
  }, [timeRange])

  const fetchAssignmentData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/assignments?range=${timeRange}`)
      const result = await response.json()
      
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Error fetching assignment data:', error)
      generateSampleData()
    } finally {
      setLoading(false)
    }
  }

  const generateSampleData = () => {
    const sampleData: AssignmentData[] = []
    const subjects = ['Math', 'Science', 'English', 'History']
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const statuses: ('completed' | 'pending' | 'overdue' | 'submitted')[] = ['completed', 'completed', 'completed', 'submitted', 'pending', 'overdue', 'pending']
    
    for (let week = 0; week < 4; week++) {
      days.forEach(day => {
        subjects.forEach(subject => {
          const status = statuses[Math.floor(Math.random() * statuses.length)]
          sampleData.push({
            date: `${day} W${week + 1}`,
            value: status === 'completed' ? 100 : status === 'submitted' ? 75 : status === 'pending' ? 50 : 25,
            subject,
            status
          })
        })
      })
    }
    setData(sampleData)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Assignment Completion Heatmap</CardTitle>
            <CardDescription>Visual representation of assignment completion rates</CardDescription>
          </div>
          <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="term">This Term</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overall Assignment Completion */}
            <Heatmap
              title="Overall Assignment Completion"
              description="Daily assignment completion rate"
              data={data.slice(0, 28)}
              colorScale="green"
            />
            
            {/* Subject-wise Assignment Completion */}
            <div className="grid grid-cols-2 gap-4">
              <Heatmap
                title="Math Assignments"
                description="Math assignment completion"
                data={data.filter(d => d.subject === 'Math').slice(0, 14)}
                colorScale="blue"
              />
              <Heatmap
                title="Science Assignments"
                description="Science assignment completion"
                data={data.filter(d => d.subject === 'Science').slice(0, 14)}
                colorScale="purple"
              />
            </div>

            {/* Assignment Stats */}
            <div className="grid grid-cols-4 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {data.filter(d => d.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {data.filter(d => d.status === 'submitted').length}
                </div>
                <div className="text-sm text-gray-600">Submitted</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {data.filter(d => d.status === 'pending').length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {data.filter(d => d.status === 'overdue').length}
                </div>
                <div className="text-sm text-gray-600">Overdue</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
