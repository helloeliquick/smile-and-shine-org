'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSmileAuth } from '@/contexts/SmileAuthContext'

export default function SmileDashboardPage() {
  const router = useRouter()
  const { profile, loading } = useSmileAuth()

  useEffect(() => {
    if (!loading) {
      if (!profile) {
        router.push('/smile-login')
      } else {
        // Redirect based on role
        switch (profile.role) {
          case 'super_admin':
            router.push('/smile-dashboard/super-admin')
            break
          case 'staff':
            router.push('/smile-dashboard/staff')
            break
          case 'member':
            router.push('/smile-dashboard/member')
            break
          case 'volunteer':
            router.push('/smile-dashboard/volunteer')
            break
          default:
            router.push('/smile-login')
        }
      }
    }
  }, [profile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-smile-charcoal">Loading...</div>
      </div>
    )
  }

  return null
}
