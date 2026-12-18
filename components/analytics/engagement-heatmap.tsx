'use client'

import { useState, useEffect } from 'react'
import { Heatmap } from './heatmap'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface EngagementData {
  date: string
  value: number
  activity: 'login' | 'assignment' | 'resource' | 'forum' | 'exam'
}

export function EngagementHeatmap() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month')
  const [data, setData] = useState<EngagementData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEngagementData()
  }, [timeRange])

  const fetchEngagementData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/engagement?range=${timeRange}`)
      const result = await response.json()
      
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Error fetching engagement data:', error)
      generateSampleData()
    } finally {
      setLoading(false)
    }
  }

  const generateSampleData = () => {
    const sampleData: EngagementData[] = []
    const activities: ('login' | 'assignment' | 'resource' | 'forum' | 'exam')[] = ['login', 'assignment', 'resource', 'forum', 'exam']
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    
    for (let week = 0; week < 4; week++) {
      days.forEach(day => {
        activities.forEach(activity => {
          sampleData.push({
            date: `${day} W${week + 1}`,
            value: Math.floor(Math.random() * 100),
            activity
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
            <CardTitle>Student Engagement Heatmap</CardTitle>
            <CardDescription>Visual representation of student engagement activities</CardDescription>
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
            {/* Overall Engagement */}
            <Heatmap
              title="Overall Engagement"
              description="Daily engagement activity level"
              data={data.slice(0, 28)}
              colorScale="green"
            />
            
            {/* Activity-wise Engagement */}
            <div className="grid grid-cols-2 gap-4">
              <Heatmap
                title="Login Activity"
                description="Platform login frequency"
                data={data.filter(d => d.activity === 'login').slice(0, 14)}
                colorScale="blue"
              />
              <Heatmap
                title="Assignment Activity"
                description="Assignment interaction rate"
                data={data.filter(d => d.activity === 'assignment').slice(0, 14)}
                colorScale="purple"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Heatmap
                title="Resource Access"
                description="Learning material access"
                data={data.filter(d => d.activity === 'resource').slice(0, 7)}
                colorScale="blue"
              />
              <Heatmap
                title="Forum Participation"
                description="Discussion forum activity"
                data={data.filter(d => d.activity === 'forum').slice(0, 7)}
                colorScale="purple"
              />
              <Heatmap
                title="Exam Activity"
                description="Test and exam participation"
                data={data.filter(d => d.activity === 'exam').slice(0, 7)}
                colorScale="red"
              />
            </div>

            {/* Engagement Stats */}
            <div className="grid grid-cols-5 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {data.filter(d => d.activity === 'login').length}
                </div>
                <div className="text-sm text-gray-600">Logins</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {data.filter(d => d.activity === 'assignment').length}
                </div>
                <div className="text-sm text-gray-600">Assignments</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {data.filter(d => d.activity === 'resource').length}
                </div>
                <div className="text-sm text-gray-600">Resources</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {data.filter(d => d.activity === 'forum').length}
                </div>
                <div className="text-sm text-gray-600">Forum Posts</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {data.filter(d => d.activity === 'exam').length}
                </div>
                <div className="text-sm text-gray-600">Exams</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
