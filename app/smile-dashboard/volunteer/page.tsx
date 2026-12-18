'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { useSmileAuth } from '@/contexts/SmileAuthContext'
import { Calendar, Clock, LogOut, Menu, X, Home, CheckCircle, FileText } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function VolunteerDashboard() {
  const { profile, logout } = useSmileAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeSection, setActiveSection] = useState('overview')
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalHours: 0,
    upcomingTasks: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const { data: activities } = await supabase
        .from('activities')
        .select('*')
        .eq('assigned_volunteer_id', profile?.id)

      setStats({
        totalTasks: activities?.length || 0,
        completedTasks: activities?.filter((a: any) => a.status === 'Completed').length || 0,
        totalHours: activities?.reduce((sum: number, a: any) => sum + (a.hours_logged || 0), 0) || 0,
        upcomingTasks: activities?.filter((a: any) => a.status === 'Pending').length || 0
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleLogout = async () => {
    await logout()
    window.location.href = '/'
  }

  const sidebarItems = [
    { id: 'overview', label: 'Dashboard', icon: Home },
    { id: 'tasks', label: 'My Tasks', icon: Calendar },
    { id: 'hours', label: 'Log Hours', icon: Clock },
    { id: 'training', label: 'Training', icon: FileText },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="font-bold text-lg text-smile-purple">Volunteer Dashboard</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-smile-charcoal">{profile?.full_name || 'Volunteer'}</span>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 bg-gradient-to-b from-smile-purple to-smile-purple/95 fixed left-0 top-16 bottom-0 flex flex-col shadow-xl">
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                    activeSection === item.id
                      ? 'bg-smile-yellow text-smile-charcoal font-semibold shadow-md'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className={`flex-1 ${sidebarOpen ? 'ml-64' : ''} p-8`}>
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">Welcome, {profile?.full_name || 'Volunteer'}</h2>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Total Tasks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-smile-purple">{stats.totalTasks}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Completed</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">{stats.completedTasks}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Hours Logged</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-smile-green">{stats.totalHours}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Upcoming</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-yellow-600">{stats.upcomingTasks}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button onClick={() => setActiveSection('tasks')} className="bg-smile-purple hover:bg-smile-green">
                      <Calendar className="w-4 h-4 mr-2" />
                      View Tasks
                    </Button>
                    <Button onClick={() => setActiveSection('hours')} variant="outline">
                      <Clock className="w-4 h-4 mr-2" />
                      Log Hours
                    </Button>
                    <Button onClick={() => setActiveSection('training')} variant="outline">
                      <FileText className="w-4 h-4 mr-2" />
                      Training Materials
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'tasks' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">My Tasks</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Task management coming soon. This will show tasks assigned to you.
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'hours' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">Log Hours</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Hour logging coming soon. This will allow you to log volunteer hours.
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'training' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">Training Materials</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Training materials coming soon. This will show training resources.
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
