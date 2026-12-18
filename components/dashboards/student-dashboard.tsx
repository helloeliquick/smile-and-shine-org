'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

export default function StudentDashboard({ userId }: { userId: string }) {
  const [classes, setClasses] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [tests, setTests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classesRes, assignmentsRes, testsRes] = await Promise.all([
          fetch('/api/classes'),
          fetch('/api/assignments'),
          fetch('/api/tests'),
        ])

        const classesData = await classesRes.json()
        const assignmentsData = await assignmentsRes.json()
        const testsData = await testsRes.json()

        setClasses(classesData || [])
        setAssignments(assignmentsData || [])
        setTests(testsData || [])
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-96">Loading...</div>
  }

  const upcomingAssignments = assignments
    .filter((a: any) => new Date(a.due_date) > new Date())
    .sort((a: any, b: any) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 5)

  const upcomingTests = tests
    .filter((t: any) => new Date(t.test_date) > new Date())
    .sort((a: any, b: any) => new Date(a.test_date).getTime() - new Date(b.test_date).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Classes Enrolled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Assignments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAssignments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Upcoming Tests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingTests.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assignments" className="w-full">
        <TabsList>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="tests">Tests</TabsTrigger>
          <TabsTrigger value="classes">Classes</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-4">
          <h3 className="text-lg font-semibold">Your Assignments</h3>
          {upcomingAssignments.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">No pending assignments</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {upcomingAssignments.map((assignment: any) => (
                <Card key={assignment.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base">{assignment.title}</CardTitle>
                      <Badge variant="outline">Pending</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      {assignment.description}
                    </p>
                    <p className="text-sm font-medium">
                      Due: {new Date(assignment.due_date).toLocaleDateString()}
                    </p>
                    <Button className="w-full">Submit Assignment</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="tests" className="space-y-4">
          <h3 className="text-lg font-semibold">Upcoming Tests</h3>
          {upcomingTests.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">No upcoming tests</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {upcomingTests.map((test: any) => (
                <Card key={test.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{test.title}</CardTitle>
                    <CardDescription>{test.subject}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm">
                      Date: {new Date(test.test_date).toLocaleDateString()}
                    </p>
                    <p className="text-sm">Max Marks: {test.max_marks}</p>
                    <Button variant="outline" className="w-full">
                      View Test Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="classes" className="space-y-4">
          <h3 className="text-lg font-semibold">Your Classes</h3>
          {classes.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">Not enrolled in any classes</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classes.map((cls: any) => (
                <Card key={cls.id}>
                  <CardHeader>
                    <CardTitle>{cls.name}</CardTitle>
                    <CardDescription>Grade {cls.grade_level}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Teacher: {cls.teacher_name || 'N/A'}
                    </p>
                    <Button variant="outline" className="w-full">
                      View Class
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
