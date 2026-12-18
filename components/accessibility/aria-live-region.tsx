'use client'

import { useState, useEffect } from 'react'

interface AriaLiveRegionProps {
  children: React.ReactNode
  ariaLive?: 'polite' | 'assertive' | 'off'
  ariaAtomic?: boolean
  ariaRelevant?: 'additions' | 'removals' | 'additions removals' | 'text' | 'additions text' | 'removals text' | 'text additions' | 'text removals' | 'removals additions' | 'all'
}

export function AriaLiveRegion({ 
  children, 
  ariaLive = 'polite',
  ariaAtomic = true,
  ariaRelevant = 'additions text'
}: AriaLiveRegionProps) {
  return (
    <div
      role="status"
      aria-live={ariaLive}
      aria-atomic={ariaAtomic}
      aria-relevant={ariaRelevant}
      className="sr-only"
    >
      {children}
    </div>
  )
}

// Hook for managing live regions
export function useAriaLive() {
  const [messages, setMessages] = useState<{ id: string; text: string; priority: 'polite' | 'assertive' }[]>([])

  const announce = (text: string, priority: 'polite' | 'assertive' = 'polite') => {
    const id = Date.now().toString()
    setMessages(prev => [...prev, { id, text, priority }])
    
    // Remove message after it's been announced
    setTimeout(() => {
      setMessages(prev => prev.filter(msg => msg.id !== id))
    }, 1000)
  }

  return { announce, messages }
}

// Component for dynamic announcements
export function DynamicAnnouncer() {
  const { messages } = useAriaLive()

  return (
    <>
      {messages.map(msg => (
        <div
          key={msg.id}
          role="status"
          aria-live={msg.priority}
          aria-atomic="true"
          className="sr-only"
        >
          {msg.text}
        </div>
      ))}
    </>
  )
}
