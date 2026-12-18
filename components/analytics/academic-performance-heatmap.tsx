'use client'

import { useState, useEffect } from 'react'
import { Heatmap } from './heatmap'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface AcademicData {
  date: string
  value: number
  subject: string
  grade: string
}

export function AcademicPerformanceHeatmap() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month')
  const [data, setData] = useState<AcademicData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAcademicData()
  }, [timeRange])

  const fetchAcademicData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/academic-performance?range=${timeRange}`)
      const result = await response.json()
      
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Error fetching academic data:', error)
      // Generate sample data for demo
      generateSampleData()
    } finally {
      setLoading(false)
    }
  }

  const generateSampleData = () => {
    const sampleData: AcademicData[] = []
    const subjects = ['Math', 'Science', 'English', 'History']
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    
    for (let week = 0; week < 4; week++) {
      days.forEach(day => {
        subjects.forEach(subject => {
          sampleData.push({
            date: `${day} W${week + 1}`,
            value: Math.floor(Math.random() * 100),
            subject,
            grade: Math.random() > 0.7 ? 'A' : Math.random() > 0.4 ? 'B' : 'C'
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
            <CardTitle>Academic Performance Heatmap</CardTitle>
            <CardDescription>Visual representation of student grades across subjects and time</CardDescription>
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
            {/* Overall Performance */}
            <Heatmap
              title="Overall Performance"
              description="Average performance across all subjects"
              data={data.slice(0, 28)}
              colorScale="green"
            />
            
            {/* Subject-wise Performance */}
            <div className="grid grid-cols-2 gap-4">
              <Heatmap
                title="Math Performance"
                description="Math grades over time"
                data={data.filter(d => d.subject === 'Math').slice(0, 14)}
                colorScale="blue"
              />
              <Heatmap
                title="Science Performance"
                description="Science grades over time"
                data={data.filter(d => d.subject === 'Science').slice(0, 14)}
                colorScale="purple"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
