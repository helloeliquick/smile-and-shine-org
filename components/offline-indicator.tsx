'use client'

import { Wifi, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { networkMonitor, NetworkStatus } from '@/lib/network-monitor'
import { Badge } from '@/components/ui/badge'

export function OfflineIndicator() {
  const [status, setStatus] = useState<NetworkStatus>(networkMonitor.getStatus())

  useEffect(() => {
    const unsubscribe = networkMonitor.subscribe((newStatus) => {
      setStatus(newStatus)
    })

    return () => unsubscribe()
  }, [])

  if (status.online) {
    return null
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-white px-4 py-2 flex items-center justify-center gap-2">
      <WifiOff className="h-4 w-4" />
      <span className="text-sm font-medium">
        You are offline. Some features may not be available.
      </span>
      {status.effectiveType && (
        <Badge variant="secondary" className="ml-2">
          {status.effectiveType}
        </Badge>
      )}
    </div>
  )
}