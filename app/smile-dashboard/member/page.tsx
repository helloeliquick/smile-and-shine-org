'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { useSmileAuth } from '@/contexts/SmileAuthContext'
import { Calendar, Users, FileText, LogOut, Menu, X, Home, Heart, Megaphone } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function MemberDashboard() {
  const { profile, logout } = useSmileAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeSection, setActiveSection] = useState('overview')
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalActivities: 0,
    totalDonations: 0,
    totalAnnouncements: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const { data: projects } = await supabase.from('projects').select('*')
      const { data: activities } = await supabase.from('activities').select('*')
      const { data: donations } = await supabase.from('donations').select('*').eq('donor_email', profile?.email)
      const { data: announcements } = await supabase.from('announcements').select('*')

      setStats({
        totalProjects: projects?.length || 0,
        totalActivities: activities?.length || 0,
        totalDonations: donations?.length || 0,
        totalAnnouncements: announcements?.length || 0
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
    { id: 'projects', label: 'Projects', icon: Calendar },
    { id: 'activities', label: 'Activities', icon: Users },
    { id: 'donations', label: 'My Donations', icon: Heart },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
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
            <span className="font-bold text-lg text-smile-purple">Member Dashboard</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-smile-charcoal">{profile?.full_name || 'Member'}</span>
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
          <aside className="w-64 bg-gradient-to-b from-smile-yellow to-smile-yellow/95 fixed left-0 top-16 bottom-0 flex flex-col shadow-xl">
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                    activeSection === item.id
                      ? 'bg-smile-purple text-white font-semibold shadow-md'
                      : 'text-smile-charcoal/90 hover:bg-white/10 hover:text-smile-charcoal'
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
              <h2 className="text-2xl font-bold text-smile-charcoal">Welcome, {profile?.full_name || 'Member'}</h2>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Projects</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-smile-purple">{stats.totalProjects}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Activities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-smile-green">{stats.totalActivities}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">My Donations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-smile-yellow">{stats.totalDonations}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-smile-charcoal/60">Announcements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-red-500">{stats.totalAnnouncements}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Get involved</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button onClick={() => setActiveSection('projects')} className="bg-smile-purple hover:bg-smile-green">
                      <Calendar className="w-4 h-4 mr-2" />
                      View Projects
                    </Button>
                    <Button onClick={() => setActiveSection('activities')} variant="outline">
                      <Users className="w-4 h-4 mr-2" />
                      Join Activities
                    </Button>
                    <Button onClick={() => window.location.href = '/donate'} variant="outline">
                      <Heart className="w-4 h-4 mr-2" />
                      Donate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'projects' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">Projects</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Project list coming soon. This will show all ongoing projects.
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'activities' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">Activities</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Activity list coming soon. This will show activities you can join.
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'donations' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">My Donations</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Donation history coming soon. This will show your donation history.
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'announcements' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-smile-charcoal">Announcements</h2>
              <Card>
                <CardContent className="p-8 text-center text-smile-charcoal/60">
                  Announcements coming soon. This will show organization announcements.
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
