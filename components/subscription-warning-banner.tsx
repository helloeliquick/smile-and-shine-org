'use client'

import { AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

interface SubscriptionStatus {
  phase: 'onboarding' | 'grace_period' | 'admin_blocked' | 'expired'
  canAccess: boolean
  accessLevel: 'full' | 'read_only' | 'blocked'
  daysRemaining: number
  message: string
  warningLevel: 'none' | 'info' | 'warning' | 'critical'
}

export function SubscriptionWarningBanner({ schoolId, userRole }: { schoolId: string | null, userRole: string }) {
  const [status, setStatus] = useState<SubscriptionStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!schoolId) {
      setLoading(false)
      return
    }

    const fetchStatus = async () => {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        const supabase = createClient(supabaseUrl, supabaseKey)

        const { data } = await supabase.auth.getUser()
        if (!data.user) return

        const response = await fetch(`/api/subscription/check-status?school_id=${schoolId}&role=${userRole}`)
        const result = await response.json()
        
        if (result.success) {
          setStatus(result)
        }
      } catch (error) {
        console.error('Failed to fetch subscription status:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStatus()
  }, [schoolId, userRole])

  if (loading || !status || dismissed || status.warningLevel === 'none') {
    return null
  }

  const getBannerStyles = () => {
    switch (status.warningLevel) {
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getIcon = () => {
    switch (status.warningLevel) {
      case 'critical':
        return <XCircle className="h-5 w-5" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />
      case 'info':
        return <Clock className="h-5 w-5" />
      default:
        return <CheckCircle className="h-5 w-5" />
    }
  }

  return (
    <div className={`border-b ${getBannerStyles()} px-4 py-3`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getIcon()}
          <div className="flex-1">
            <p className="font-medium">
              {status.phase === 'onboarding' && 'Trial Period'}
              {status.phase === 'grace_period' && 'Grace Period Active'}
              {status.phase === 'admin_blocked' && 'Admin Access Restricted'}
              {status.phase === 'expired' && 'Access Suspended'}
            </p>
            <p className="text-sm opacity-90">{status.message}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {status.daysRemaining > 0 && (
            <div className="text-center">
              <div className="text-2xl font-bold">{status.daysRemaining}</div>
              <div className="text-xs">day{status.daysRemaining > 1 ? 's' : ''} left</div>
            </div>
          )}
          <button
            onClick={() => setDismissed(true)}
            className="opacity-60 hover:opacity-100"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
