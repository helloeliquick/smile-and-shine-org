'use client'

import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'

interface CountdownTimerProps {
  endDate: string
  onExpiry?: () => void
}

export function SubscriptionCountdown({ endDate, onExpiry }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const end = new Date(endDate).getTime()
      const difference = end - now

      if (difference <= 0) {
        setExpired(true)
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        if (onExpiry) onExpiry()
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds })
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [endDate, onExpiry])

  if (expired) {
    return (
      <div className="flex items-center gap-2 text-red-600">
        <Clock className="h-4 w-4" />
        <span className="font-semibold">Expired</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <Clock className="h-4 w-4" />
      <div className="flex gap-1">
        {timeLeft.days > 0 && (
          <span className="font-mono font-semibold">
            {timeLeft.days}d
          </span>
        )}
        <span className="font-mono font-semibold">
          {String(timeLeft.hours).padStart(2, '0')}h
        </span>
        <span className="font-mono font-semibold">
          {String(timeLeft.minutes).padStart(2, '0')}m
        </span>
        <span className="font-mono font-semibold">
          {String(timeLeft.seconds).padStart(2, '0')}s
        </span>
      </div>
    </div>
  )
}
