'use client'

import { useState, useEffect } from 'react'
import { Heatmap } from './heatmap'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface AttendanceData {
  date: string
  value: number
  status: 'present' | 'absent' | 'late' | 'excused'
}

export function AttendanceHeatmap() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month')
  const [data, setData] = useState<AttendanceData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAttendanceData()
  }, [timeRange])

  const fetchAttendanceData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/attendance?range=${timeRange}`)
      const result = await response.json()
      
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Error fetching attendance data:', error)
      generateSampleData()
    } finally {
      setLoading(false)
    }
  }

  const generateSampleData = () => {
    const sampleData: AttendanceData[] = []
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const statuses: ('present' | 'absent' | 'late' | 'excused')[] = ['present', 'present', 'present', 'present', 'late', 'absent', 'excused']
    
    for (let week = 0; week < 4; week++) {
      days.forEach(day => {
        const status = statuses[Math.floor(Math.random() * statuses.length)]
        sampleData.push({
          date: `${day} W${week + 1}`,
          value: status === 'present' ? 100 : status === 'late' ? 75 : status === 'excused' ? 50 : 0,
          status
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
            <CardTitle>Attendance Pattern Heatmap</CardTitle>
            <CardDescription>Visual representation of student attendance over time</CardDescription>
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
            {/* Overall Attendance */}
            <Heatmap
              title="Overall Attendance"
              description="Daily attendance record"
              data={data.slice(0, 28)}
              colorScale="green"
            />
            
            {/* Attendance Breakdown */}
            <div className="grid grid-cols-2 gap-4">
              <Heatmap
                title="Weekday Attendance"
                description="Monday-Friday attendance"
                data={data.filter((_, i) => i % 7 < 5).slice(0, 20)}
                colorScale="blue"
              />
              <Heatmap
                title="Weekend Activity"
                description="Saturday-Sunday activity"
                data={data.filter((_, i) => i % 7 >= 5).slice(0, 8)}
                colorScale="purple"
              />
            </div>

            {/* Attendance Stats */}
            <div className="grid grid-cols-4 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {data.filter(d => d.status === 'present').length}
                </div>
                <div className="text-sm text-gray-600">Present</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {data.filter(d => d.status === 'absent').length}
                </div>
                <div className="text-sm text-gray-600">Absent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {data.filter(d => d.status === 'late').length}
                </div>
                <div className="text-sm text-gray-600">Late</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {data.filter(d => d.status === 'excused').length}
                </div>
                <div className="text-sm text-gray-600">Excused</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
