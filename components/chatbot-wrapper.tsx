'use client'

import { usePathname } from 'next/navigation'
import EliChatbot from './eli-chatbot'

export default function ChatbotWrapper() {
  const pathname = usePathname()
  // Only show chatbot on landing page
  const isLandingPage = pathname === '/' || pathname === '/login' || pathname === '/register'
  
  if (!isLandingPage) return null
  
  return <EliChatbot />
}
