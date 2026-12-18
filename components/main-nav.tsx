'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  School,
  Briefcase,
  GraduationCap,
  MessageSquare,
  Award,
  Clock,
  Home,
  User,
  Crown,
  Target,
  Video,
  Calendar,
  Mail,
  Building,
  CreditCard,
  HelpCircle,
  Plus,
  Image as ImageIcon,
  MessageCircle,
  Gift,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

const ROLE_NAVS: Record<string, NavItem[]> = {
  superadmin: [
    { label: 'Dashboard', href: '/superadmin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'School Management', href: '/superadmin/schools', icon: <School className="w-5 h-5" /> },
    { label: 'Branch Admins', href: '/superadmin/branch-admins', icon: <Users className="w-5 h-5" /> },
    { label: 'EOC Subjects', href: '/superadmin/eoc-subjects', icon: <BookOpen className="w-5 h-5" /> },
    { label: 'Professional Board Exams', href: '/superadmin/board-exams', icon: <Award className="w-5 h-5" /> },
    { label: 'Eliquick Open Class', href: '/superadmin/open-class', icon: <Crown className="w-5 h-5" /> },
    { label: 'Analytics', href: '/superadmin/analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Subscription', href: '/superadmin/subscription', icon: <Settings className="w-5 h-5" /> },
    { label: 'Feedback', href: '/superadmin/feedback', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Landing Page', href: '/superadmin/landing-page', icon: <FileText className="w-5 h-5" /> },
    { label: 'Blog Posts', href: '/superadmin/news', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Newsletter', href: '/superadmin/newsletter', icon: <Mail className="w-5 h-5" /> },
    { label: 'Footer', href: '/superadmin/footer', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Communication', href: '/superadmin/communication', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Reports', href: '/superadmin/reports', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Free Trial Requests', href: '/superadmin/inquiries', icon: <MessageCircle className="w-5 h-5" /> },
    { label: 'Referrals', href: '/superadmin/referrals', icon: <Gift className="w-5 h-5" /> },
    { label: 'Help & Tutorials', href: '/superadmin/tutorials', icon: <HelpCircle className="w-5 h-5" /> },
    { label: 'Settings', href: '/superadmin/settings', icon: <Settings className="w-5 h-5" /> },
  ],
  branchadmin: [
    { label: 'Dashboard', href: '/branchadmin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Students', href: '/branchadmin/students', icon: <Users className="w-5 h-5" /> },
    { label: 'Grades', href: '/branchadmin/grades', icon: <BookOpen className="w-5 h-5" /> },
    { label: 'Subjects', href: '/branchadmin/subjects', icon: <FileText className="w-5 h-5" /> },
    { label: 'Teachers', href: '/branchadmin/teachers', icon: <Users className="w-5 h-5" /> },
    { label: 'Parents', href: '/branchadmin/parents', icon: <Users className="w-5 h-5" /> },
    { label: 'Subscription', href: '/branchadmin/subscription', icon: <Settings className="w-5 h-5" /> },
    { label: 'Communication', href: '/branchadmin/communication', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Reports', href: '/branchadmin/reports', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Help & Tutorials', href: '/branchadmin/tutorials', icon: <HelpCircle className="w-5 h-5" /> },
    { label: 'Settings', href: '/branchadmin/settings', icon: <Settings className="w-5 h-5" /> },
  ],
  teacher: [
    { label: 'Dashboard', href: '/teacher', icon: <Home className="w-5 h-5" /> },
    { label: 'My Grades', href: '/teacher/grades', icon: <Award className="w-5 h-5" /> },
    { label: 'My Subjects', href: '/teacher/subjects', icon: <BookOpen className="w-5 h-5" /> },
    { label: 'Manage Grades', href: '/teacher/manage-grades', icon: <School className="w-5 h-5" /> },
    { label: 'Students', href: '/teacher/students', icon: <Users className="w-5 h-5" /> },
    { label: 'Resources', href: '/teacher/resources', icon: <FileText className="w-5 h-5" /> },
    { label: 'Live Tutorial', href: '/teacher/live-tutorial', icon: <Video className="w-5 h-5" /> },
    { label: 'Recorded Lessons', href: '/teacher/recorded-lessons', icon: <Video className="w-5 h-5" /> },
    { label: 'Test & Exams', href: '/teacher/tests', icon: <Award className="w-5 h-5" /> },
    { label: 'Gamified Quiz', href: '/teacher/gamified-quiz', icon: <Target className="w-5 h-5" /> },
    { label: 'Question Bank', href: '/teacher/gamified-quiz/question-bank', icon: <BookOpen className="w-5 h-5" /> },
    { label: 'Assignment', href: '/teacher/assignments', icon: <FileText className="w-5 h-5" /> },
    { label: 'Attendance', href: '/teacher/attendance', icon: <Users className="w-5 h-5" /> },
    { label: 'Schedule', href: '/teacher/schedule', icon: <Calendar className="w-5 h-5" /> },
    { label: 'Results', href: '/teacher/results', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Communication', href: '/teacher/communication', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Reports', href: '/teacher/reports', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Help & Tutorials', href: '/teacher/tutorials', icon: <HelpCircle className="w-5 h-5" /> },
    { label: 'Settings', href: '/teacher/settings', icon: <Settings className="w-5 h-5" /> },
  ],
  student: [
    { label: 'Home', href: '/student', icon: <Home className="w-5 h-5" /> },
    { label: 'Join Grade', href: '/student/join-grade', icon: <School className="w-5 h-5" /> },
    { label: 'Grades', href: '/student/grades', icon: <Award className="w-5 h-5" /> },
    { label: 'Students', href: '/student/classmates', icon: <Users className="w-5 h-5" /> },
    { label: 'Resources', href: '/student/resources', icon: <FileText className="w-5 h-5" /> },
    { label: 'Live Tutorial', href: '/student/live-tutorial', icon: <Video className="w-5 h-5" /> },
    { label: 'Recorded Lessons', href: '/student/recorded-lessons', icon: <Video className="w-5 h-5" /> },
    { label: 'Test & Exams', href: '/student/tests', icon: <Award className="w-5 h-5" /> },
    { label: 'Gamified Quiz', href: '/student/gamified-quiz', icon: <Target className="w-5 h-5" /> },
    { label: 'Assignments', href: '/student/assignments', icon: <FileText className="w-5 h-5" /> },
    { label: 'Attendance', href: '/student/attendance', icon: <Clock className="w-5 h-5" /> },
    { label: 'Results', href: '/student/results', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Communication', href: '/student/messages', icon: <MessageSquare className="w-5 h-5" /> },
        { label: 'Schedule', href: '/student/schedule', icon: <Calendar className="w-5 h-5" /> },
    { label: 'Reports', href: '/student/progress', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Help & Tutorials', href: '/student/tutorials', icon: <HelpCircle className="w-5 h-5" /> },
    { label: 'Settings', href: '/student/settings', icon: <Settings className="w-5 h-5" /> },
  ],
  examiner: [
    { label: 'Dashboard', href: '/examiner', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Create Open Class', href: '/examiner/create-open-class', icon: <Plus className="w-5 h-5" /> },
    { label: 'My Open Classes', href: '/examiner/my-open-classes', icon: <BookOpen className="w-5 h-5" /> },
    { label: 'Help & Tutorials', href: '/examiner/help-tutorials', icon: <HelpCircle className="w-5 h-5" /> },
    { label: 'Thumbnail Templates', href: '/examiner/thumbnail-templates', icon: <ImageIcon className="w-5 h-5" /> },
    { label: 'Settings', href: '/examiner/settings', icon: <Settings className="w-5 h-5" /> },
  ],
  parent: [
    { label: 'Home', href: '/parent', icon: <Home className="w-5 h-5" /> },
    { label: 'Child Progress', href: '/parent/child-progress', icon: <GraduationCap className="w-5 h-5" /> },
    { label: 'Tests & Exams', href: '/parent/tests', icon: <Award className="w-5 h-5" /> },
    { label: 'Results', href: '/parent/results', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Attendance', href: '/parent/attendance', icon: <Users className="w-5 h-5" /> },
    { label: 'Communication', href: '/parent/communication', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Help & Tutorials', href: '/parent/tutorials', icon: <HelpCircle className="w-5 h-5" /> },
    { label: 'Settings', href: '/parent/settings', icon: <Settings className="w-5 h-5" /> },
  ],
}

export function MainNav({ role }: { role: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const navItems = ROLE_NAVS[role] || []
  const [schoolInfo, setSchoolInfo] = useState<any>(null)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    // Only fetch school info for branch admin role
    if (role === 'branchadmin') {
      const userData = localStorage.getItem('user')
      console.log('MainNav - User data from localStorage:', userData)
      
      if (userData) {
        const parsedUser = JSON.parse(userData)
        console.log('MainNav - Parsed user:', parsedUser)
        setUser(parsedUser)
        
        // Fetch school information
        if (parsedUser.school_id) {
          console.log('MainNav - Fetching school for ID:', parsedUser.school_id)
          fetchSchoolInfo(parsedUser.school_id)
        } else {
          console.log('MainNav - No school_id found in user data')
        }
      } else {
        console.log('MainNav - No user data found in localStorage')
      }
    }
  }, [role])

  const fetchSchoolInfo = async (schoolId) => {
    try {
      console.log('MainNav - Making request to:', `/api/schools/${schoolId}`)
      const response = await fetch(`/api/schools/${schoolId}`)
      console.log('MainNav - Response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('MainNav - School data received:', data)
        setSchoolInfo(data.school)
      } else {
        console.log('MainNav - Failed to fetch school:', response.statusText)
      }
    } catch (error) {
      console.error('MainNav - Error fetching school info:', error)
    }
  }

  const handleLogout = async () => {
    try {
      // Clear any local storage/session data
      localStorage.clear()
      sessionStorage.clear()
      
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        toast.success('Logged out successfully')
      } else {
        toast.error('Failed to logout')
      }
      
      // Force redirect to login page regardless of response
      window.location.href = '/login'
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Error during logout')
      // Force redirect even on error
      window.location.href = '/login'
    }
  }

  return (
    <aside className="w-64 bg-gradient-to-b from-sidebar to-sidebar/95 text-sidebar-foreground min-h-screen flex flex-col border-r border-sidebar-border">
      {/* Logo Section */}
      <div className="p-6 border-b border-sidebar-border/50">
        <Link href={`/${role}`} className="flex items-center gap-3 hover:opacity-80 transition">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sidebar-accent to-accent flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-sidebar-accent-foreground" />
          </div>
          <div>
            <div className="font-bold text-sm">Eliquick</div>
            <div className="text-xs opacity-75 capitalize">{role}</div>
          </div>
        </Link>
        
        {/* School Info - For Branch Admin, Teacher, Parent */}
        {(role === 'branchadmin' || role === 'teacher' || role === 'parent') && schoolInfo?.name && (
          <div className="mt-4 px-3 py-2 bg-slate-100 rounded-lg border border-slate-300">
            <div className="flex items-center gap-2 text-xs">
              <Building className="w-3 h-3 text-slate-600" />
              <span className="font-medium text-slate-800">
                {schoolInfo.name}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <button
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                pathname === item.href || pathname.startsWith(item.href + '/')
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg'
                  : 'text-sidebar-foreground hover:bg-sidebar-primary/20'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          </Link>
        ))}
      </nav>

      {/* Profile and Logout */}
      <div className="p-4 border-t border-sidebar-border/50 space-y-2">
        <Link href={`/${role}/profile`}>
          <button className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-sidebar-foreground hover:bg-sidebar-primary/20">
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>
        </Link>
        <Button
          onClick={handleLogout}
          className="w-full gap-2 bg-destructive/90 hover:bg-destructive text-white"
          size="sm"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </aside>
  )
}
