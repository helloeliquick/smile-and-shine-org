'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Calendar,
  Settings,
  School
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Students', href: '/branchadmin/students', icon: Users },
  { name: 'Teachers', href: '/branchadmin/teachers', icon: GraduationCap },
  { name: 'Parents', href: '/branchadmin/parents', icon: BookOpen },
  { name: 'Grades', href: '/branchadmin/grades', icon: School },
  { name: 'Schedule', href: '/branchadmin/schedule', icon: Calendar },
  { name: 'Settings', href: '/branchadmin/settings', icon: Settings },
]

export function ProtectedSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r bg-background">
      <div className="flex h-full flex-col">
        <div className="p-6">
          <h2 className="text-lg font-semibold">Branch Admin</h2>
          <p className="text-sm text-muted-foreground">Management Portal</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
