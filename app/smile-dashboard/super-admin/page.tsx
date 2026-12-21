'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSmileAuth } from '@/contexts/SmileAuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderTree,
  HeartHandshake,
  Handshake,
  BarChart3,
  DollarSign,
  Bell,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
  Calendar,
  Shield,
  Image as ImageIcon,
  Globe,
  Megaphone,
  Archive,
  Lock,
  Database,
  Paintbrush,
  ChevronDown,
  ChevronRight
} from 'lucide-react'

export default function SuperAdminDashboard() {
  const router = useRouter()
  const { profile, logout } = useSmileAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeSection, setActiveSection] = useState('overview')
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['OVERVIEW']))

  const toggleSection = (category: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(category)) {
      newExpanded.delete(category)
    } else {
      newExpanded.add(category)
    }
    setExpandedSections(newExpanded)
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  const sidebarSections = [
    {
      category: 'OVERVIEW',
      items: [
        { id: 'overview', label: 'Dashboard Home', icon: Home },
      ]
    },
    {
      category: 'ORGANIZATION',
      items: [
        { id: 'org-profile', label: 'Organization Profile', icon: Building2 },
        { id: 'user-management', label: 'User Management', icon: Users },
        { id: 'staff-management', label: 'Staff Management', icon: Users },
        { id: 'team-management', label: 'Team Management', icon: Users },
        { id: 'leadership-management', label: 'Leadership Management', icon: Users },
        { id: 'roles-permissions', label: 'Roles and Permissions', icon: Shield },
      ]
    },
    {
      category: 'PROGRAMS AND PROJECTS',
      items: [
        { id: 'content-thematic-areas', label: 'Thematic Areas', icon: FolderTree },
        { id: 'projects', label: 'Projects', icon: FolderTree },
        { id: 'activities', label: 'Activities', icon: Calendar },
        { id: 'beneficiaries', label: 'Beneficiaries', icon: HeartHandshake },
      ]
    },
    {
      category: 'APPLICATIONS',
      items: [
        { id: 'volunteer-applications', label: 'Volunteer Applications', icon: Users },
        { id: 'membership-applications', label: 'Membership Applications', icon: Users },
        { id: 'partnership-applications', label: 'Partnership Applications', icon: Handshake },
        { id: 'donation-applications', label: 'Donation Applications', icon: DollarSign },
        { id: 'donation-settings', label: 'Donation Settings', icon: Settings },
      ]
    },
    {
      category: 'CONTENT MANAGEMENT',
      items: [
        { id: 'content-management', label: 'Policy Pages', icon: FileText },
        { id: 'annual-reports', label: 'Annual Reports', icon: Calendar },
        { id: 'publications-management', label: 'Publications', icon: FileText },
        { id: 'news-management', label: 'News & Updates', icon: Megaphone },
      ]
    },
    {
      category: 'COMMUNITY MANAGEMENT',
      items: [
        { id: 'beneficiary-management', label: 'Beneficiary Management', icon: HeartHandshake },
        { id: 'school-records', label: 'School Records', icon: Building2 },
        { id: 'community-records', label: 'Community Records', icon: Users },
        { id: 'field-visits', label: 'Field Visits', icon: Globe },
        { id: 'volunteer-assignments', label: 'Volunteer Assignments', icon: Users },
      ]
    },
    {
      category: 'MONITORING AND EVALUATION',
      items: [
        { id: 'impact-indicators', label: 'Impact Indicators', icon: BarChart3 },
        { id: 'project-results', label: 'Project Results', icon: BarChart3 },
        { id: 'beneficiary-statistics', label: 'Beneficiary Statistics', icon: Users },
        { id: 'activity-monitoring', label: 'Activity Monitoring', icon: Calendar },
        { id: 'evidence-documentation', label: 'Evidence and Documentation', icon: ImageIcon },
        { id: 'me-reports', label: 'M&E Reports', icon: FileText },
      ]
    },
    {
      category: 'FINANCE',
      items: [
        { id: 'donations', label: 'Donations', icon: DollarSign },
        { id: 'income-records', label: 'Income Records', icon: DollarSign },
        { id: 'expenditure-records', label: 'Expenditure Records', icon: DollarSign },
        { id: 'project-budgets', label: 'Project Budgets', icon: DollarSign },
        { id: 'financial-reports', label: 'Financial Reports', icon: FileText },
        { id: 'donor-records', label: 'Donor Records', icon: Users },
      ]
    },
    {
      category: 'COMMUNICATION',
      items: [
        { id: 'events', label: 'Events', icon: Calendar },
        { id: 'announcements', label: 'Announcements', icon: Megaphone },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'newsletter-subscribers', label: 'Newsletter Subscribers', icon: Users },
        { id: 'contact-inquiries', label: 'Contact Inquiries', icon: Users },
      ]
    },
    {
      category: 'CONTENT MANAGEMENT',
      items: [
        { id: 'landing-page', label: 'Landing Page Settings', icon: Paintbrush },
        { id: 'homepage-content', label: 'Homepage Content', icon: LayoutDashboard },
        { id: 'about-us', label: 'About Us', icon: FileText },
        { id: 'content-thematic-areas', label: 'Thematic Areas', icon: FolderTree },
        { id: 'projects-stories', label: 'Projects and Stories', icon: FileText },
        { id: 'blog-news', label: 'Blog and News', icon: FileText },
        { id: 'media-gallery', label: 'Media Gallery', icon: ImageIcon },
        { id: 'resources', label: 'Resources', icon: Archive },
        { id: 'partners', label: 'Partners', icon: Building2 },
        { id: 'footer-social', label: 'Footer and Social Links', icon: Globe },
        { id: 'impact-stats', label: 'Impact Statistics', icon: BarChart3 },
      ]
    },
    {
      category: 'DOCUMENT MANAGEMENT',
      items: [
        { id: 'org-documents', label: 'Organizational Documents', icon: FileText },
        { id: 'constitution', label: 'Constitution', icon: FileText },
        { id: 'policies', label: 'Policies', icon: Shield },
        { id: 'agreements', label: 'Agreements', icon: FileText },
        { id: 'reports-archive', label: 'Reports', icon: FileText },
        { id: 'meeting-minutes', label: 'Meeting Minutes', icon: FileText },
      ]
    },
    {
      category: 'SYSTEM SETTINGS',
      items: [
        { id: 'general-settings', label: 'General Settings', icon: Settings },
        { id: 'branding', label: 'Branding', icon: Paintbrush },
        { id: 'system-roles', label: 'Roles and Permissions', icon: Shield },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'audit-logs', label: 'Audit Logs', icon: FileText },
        { id: 'backup-data', label: 'Backup and Data Management', icon: Database },
      ]
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-50 h-16">
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="font-bold text-lg text-smile-purple">Super Admin Dashboard</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-smile-charcoal">{profile?.full_name || 'Super Admin'}</span>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {sidebarOpen && (
          <aside className="w-64 bg-gradient-to-b from-smile-purple to-smile-purple/95 fixed left-0 top-16 bottom-0 flex flex-col shadow-xl">
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              {sidebarSections.map((section, sectionIndex) => (
                <div key={section.category}>
                  <button
                    onClick={() => toggleSection(section.category)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase rounded-lg transition-all ${
                      expandedSections.has(section.category)
                        ? 'bg-white/20 text-white'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{section.category}</span>
                    {expandedSections.has(section.category) ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                  {expandedSections.has(section.category) && (
                    <ul className="mt-1 space-y-1 pl-2">
                      {section.items.map((item, itemIndex) => (
                        <li key={item.id}>
                          <button
                            onClick={() => {
                              if (item.id === 'landing-page') {
                                window.location.href = '/smile-dashboard/super-admin/landing-page'
                              } else if (item.id === 'footer-social') {
                                window.location.href = '/smile-dashboard/super-admin/social-media'
                              } else if (item.id === 'impact-stats') {
                                window.location.href = '/smile-dashboard/super-admin/impact-statistics'
                              } else if (item.id === 'user-management') {
                                window.location.href = '/smile-dashboard/super-admin/users'
                              } else if (item.id === 'staff-management') {
                                window.location.href = '/smile-dashboard/super-admin/staff-management'
                              } else if (item.id === 'team-management') {
                                window.location.href = '/smile-dashboard/super-admin/team-management'
                              } else if (item.id === 'leadership-management') {
                                window.location.href = '/smile-dashboard/super-admin/leadership-management'
                              } else if (item.id === 'org-profile') {
                                window.location.href = '/smile-dashboard/super-admin/organization'
                              } else if (item.id === 'content-thematic-areas') {
                                window.location.href = '/smile-dashboard/super-admin/thematic-areas'
                              } else if (item.id === 'projects') {
                                window.location.href = '/smile-dashboard/super-admin/projects'
                              } else if (item.id === 'activities') {
                                window.location.href = '/smile-dashboard/super-admin/activities'
                              } else if (item.id === 'beneficiary-management') {
                                window.location.href = '/smile-dashboard/super-admin/beneficiaries'
                              } else if (item.id === 'donations') {
                                window.location.href = '/smile-dashboard/super-admin/donations'
                              } else if (item.id === 'events') {
                                window.location.href = '/smile-dashboard/super-admin/events'
                              } else if (item.id === 'announcements') {
                                window.location.href = '/smile-dashboard/super-admin/announcements'
                              } else if (item.id === 'volunteer-applications') {
                                window.location.href = '/smile-dashboard/super-admin/volunteer-applications'
                              } else if (item.id === 'membership-applications') {
                                window.location.href = '/smile-dashboard/super-admin/membership-applications'
                              } else if (item.id === 'partnership-applications') {
                                window.location.href = '/smile-dashboard/super-admin/partnership-applications'
                              } else if (item.id === 'donation-applications') {
                                window.location.href = '/smile-dashboard/super-admin/donation-applications'
                              } else if (item.id === 'donation-settings') {
                                window.location.href = '/smile-dashboard/super-admin/donation-settings'
                              } else if (item.id === 'content-management') {
                                window.location.href = '/smile-dashboard/super-admin/content-management'
                              } else if (item.id === 'annual-reports') {
                                window.location.href = '/smile-dashboard/super-admin/annual-reports'
                              } else if (item.id === 'publications-management') {
                                window.location.href = '/smile-dashboard/super-admin/publications-management'
                              } else if (item.id === 'news-management') {
                                window.location.href = '/smile-dashboard/super-admin/news-management'
                              } else if (item.id === 'constitution') {
                                window.location.href = '/smile-dashboard/super-admin/constitution'
                              } else if (item.id === 'policies') {
                                window.location.href = '/smile-dashboard/super-admin/policies'
                              } else if (item.id === 'agreements') {
                                window.location.href = '/smile-dashboard/super-admin/agreements'
                              } else if (item.id === 'reports-archive') {
                                window.location.href = '/smile-dashboard/super-admin/reports-archive'
                              } else if (item.id === 'meeting-minutes') {
                                window.location.href = '/smile-dashboard/super-admin/meeting-minutes'
                              } else if (item.id === 'homepage-content') {
                                window.location.href = '/smile-dashboard/super-admin/homepage-content'
                              } else if (item.id === 'about-us') {
                                window.location.href = '/smile-dashboard/super-admin/about-us'
                              } else if (item.id === 'media-gallery') {
                                window.location.href = '/smile-dashboard/super-admin/media-gallery'
                              } else if (item.id === 'resources') {
                                window.location.href = '/smile-dashboard/super-admin/resources'
                              } else if (item.id === 'partners') {
                                window.location.href = '/smile-dashboard/super-admin/partners'
                              } else if (item.id === 'income-records') {
                                window.location.href = '/smile-dashboard/super-admin/income-records'
                              } else if (item.id === 'expenditure-records') {
                                window.location.href = '/smile-dashboard/super-admin/expenditure-records'
                              } else if (item.id === 'project-budgets') {
                                window.location.href = '/smile-dashboard/super-admin/project-budgets'
                              } else if (item.id === 'financial-reports') {
                                window.location.href = '/smile-dashboard/super-admin/financial-reports'
                              } else if (item.id === 'donor-records') {
                                window.location.href = '/smile-dashboard/super-admin/donor-records'
                              } else if (item.id === 'school-records') {
                                window.location.href = '/smile-dashboard/super-admin/school-records'
                              } else if (item.id === 'community-records') {
                                window.location.href = '/smile-dashboard/super-admin/community-records'
                              } else if (item.id === 'field-visits') {
                                window.location.href = '/smile-dashboard/super-admin/field-visits'
                              } else if (item.id === 'volunteer-assignments') {
                                window.location.href = '/smile-dashboard/super-admin/volunteer-assignments'
                              } else {
                                setActiveSection(item.id)
                              }
                            }}
                            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all ${
                              activeSection === item.id
                                ? 'bg-smile-yellow text-smile-charcoal font-semibold shadow-md'
                                : 'text-white/90 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <item.icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
            <div className="p-4 border-t border-white/20 bg-smile-purple/30">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/50"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </Button>
            </div>
          </aside>
        )}

        <main className={`flex-1 p-6 ${sidebarOpen ? 'ml-64' : ''}`}>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-smile-charcoal capitalize">{activeSection.replace(/-/g, ' ')}</h1>
            <p className="text-smile-charcoal/60">Manage and configure {activeSection.replace(/-/g, ' ')}</p>
          </div>
          
          {/* Landing Page Settings - Implemented */}
          {activeSection === 'landing-page' && (
            <div>
              <iframe 
                src="/smile-dashboard/super-admin/landing-page" 
                className="w-full h-[calc(100vh-200px)] border-0 rounded-lg"
                title="Landing Page Settings"
              />
            </div>
          )}

          {/* Other sections - Placeholder */}
          {activeSection !== 'landing-page' && (
            <Card>
              <CardHeader>
                <CardTitle>{activeSection.replace(/-/g, ' ')}</CardTitle>
                <CardDescription>
                  This section is under development. 
                  <br />
                  <span className="text-sm text-smile-charcoal/50">
                    ℹ️ Currently displays placeholder. Full database integration and CRUD operations will be built for each section.
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-smile-charcoal/60">
                  <Settings className="w-16 h-16 mx-auto mb-4 text-smile-purple/30" />
                  <p>Content management interface will be built here</p>
                  <p className="text-sm mt-2">Database tables are ready and waiting to be connected</p>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  )
}
