'use client'

import { useSessionTracking } from '@/hooks/use-session-tracking'

export function SessionTracker() {
  useSessionTracking()
  return null // This component doesn't render anything, just tracks sessions
}
