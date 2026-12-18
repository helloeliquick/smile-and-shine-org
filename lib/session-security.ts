/**
 * Eliquery Security: Session Management
 * Enhanced session security without external dependencies
 */

import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

// Session configuration
export const SESSION_CONFIG = {
  timeoutMinutes: 30, // 30 minutes inactivity timeout
  maxConcurrentSessions: 3, // Maximum concurrent sessions per user
  absoluteTimeoutHours: 24, // Absolute session timeout (24 hours)
  cookieSecure: process.env.NODE_ENV === 'production',
  cookieHttpOnly: true,
  cookieSameSite: 'strict' as const,
  bindingEnabled: true, // Enable IP + User Agent binding
}

// Session interface
export interface UserSession {
  id: string
  user_id: string
  ip_address: string
  user_agent: string
  device_info: string
  created_at: string
  last_activity: string
  is_active: boolean
}

// Device fingerprinting (basic implementation)
export function getDeviceFingerprint(userAgent: string): string {
  // Simple hash of user agent for device identification
  let hash = 0
  for (let i = 0; i < userAgent.length; i++) {
    const char = userAgent.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16)
}

// Get client IP address
export function getClientIP(request: Request): string {
  // Try various headers for IP
  const headers = request.headers
  const forwarded = headers.get('x-forwarded-for')
  const realIP = headers.get('x-real-ip')
  const cfIP = headers.get('cf-connecting-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  if (cfIP) {
    return cfIP
  }
  
  return 'unknown'
}

// Get user agent
export function getUserAgent(request: Request): string {
  return request.headers.get('user-agent') || 'unknown'
}

// Create session record
export async function createSession(
  userId: string,
  request: Request
): Promise<string> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const ipAddress = getClientIP(request)
  const userAgent = getUserAgent(request)
  const deviceFingerprint = getDeviceFingerprint(userAgent)
  const deviceId = `device-${deviceFingerprint}`

  // Check concurrent session limit
  const { data: existingSessions } = await supabase
    .from('user_sessions')
    .select('id')
    .eq('user_id', userId)
    .eq('is_active', true)

  if (existingSessions && existingSessions.length >= SESSION_CONFIG.maxConcurrentSessions) {
    // Remove oldest session
    const oldestSession = existingSessions.sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    )[0]
    
    await supabase
      .from('user_sessions')
      .update({ is_active: false })
      .eq('id', oldestSession.id)
  }

  // Create new session
  const { data: session, error } = await supabase
    .from('user_sessions')
    .insert({
      user_id: userId,
      ip_address: ipAddress,
      user_agent: userAgent,
      device_info: deviceId,
      is_active: true,
      created_at: new Date().toISOString(),
      last_activity: new Date().toISOString()
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating session:', error)
    throw new Error('Failed to create session')
  }

  return session.id
}

// Validate session (check binding and timeout)
export async function validateSession(
  sessionId: string,
  request: Request
): Promise<{ valid: boolean; reason?: string }> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: session, error } = await supabase
    .from('user_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('is_active', true)
    .single()

  if (error || !session) {
    return { valid: false, reason: 'Session not found or inactive' }
  }

  // Check inactivity timeout
  const lastActivity = new Date(session.last_activity)
  const now = new Date()
  const inactivityMinutes = (now.getTime() - lastActivity.getTime()) / (1000 * 60)

  if (inactivityMinutes > SESSION_CONFIG.timeoutMinutes) {
    // Mark session as inactive
    await supabase
      .from('user_sessions')
      .update({ is_active: false })
      .eq('id', sessionId)
    
    return { valid: false, reason: 'Session expired due to inactivity' }
  }

  // Check absolute timeout
  const createdAt = new Date(session.created_at)
  const absoluteHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

  if (absoluteHours > SESSION_CONFIG.absoluteTimeoutHours) {
    await supabase
      .from('user_sessions')
      .update({ is_active: false })
      .eq('id', sessionId)
    
    return { valid: false, reason: 'Session expired (absolute timeout)' }
  }

  // Check session binding if enabled
  if (SESSION_CONFIG.bindingEnabled) {
    const currentIP = getClientIP(request)
    const currentUA = getUserAgent(request)

    if (session.ip_address !== currentIP) {
      await supabase
        .from('user_sessions')
        .update({ is_active: false })
        .eq('id', sessionId)
      
      return { valid: false, reason: 'IP address mismatch' }
    }

    if (session.user_agent !== currentUA) {
      await supabase
        .from('user_sessions')
        .update({ is_active: false })
        .eq('id', sessionId)
      
      return { valid: false, reason: 'User agent mismatch' }
    }
  }

  // Update last activity
  await supabase
    .from('user_sessions')
    .update({ last_activity: new Date().toISOString() })
    .eq('id', sessionId)

  return { valid: true }
}

// Terminate session
export async function terminateSession(sessionId: string): Promise<void> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  await supabase
    .from('user_sessions')
    .update({ is_active: false })
    .eq('id', sessionId)
}

// Terminate all user sessions except current
export async function terminateOtherSessions(
  userId: string,
  currentSessionId: string
): Promise<void> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  await supabase
    .from('user_sessions')
    .update({ is_active: false })
    .eq('user_id', userId)
    .neq('id', currentSessionId)
}

// Get user's active sessions
export async function getUserSessions(userId: string): Promise<UserSession[]> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data, error } = await supabase
    .from('user_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('last_activity', { ascending: false })

  if (error) {
    console.error('Error fetching user sessions:', error)
    return []
  }

  return data || []
}

// Clean up expired sessions (should be run periodically)
export async function cleanupExpiredSessions(): Promise<number> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const timeoutThreshold = new Date()
  timeoutThreshold.setMinutes(timeoutThreshold.getMinutes() - SESSION_CONFIG.timeoutMinutes)

  const { error } = await supabase
    .from('user_sessions')
    .update({ is_active: false })
    .lt('last_activity', timeoutThreshold.toISOString())
    .eq('is_active', true)

  if (error) {
    console.error('Error cleaning up sessions:', error)
    return 0
  }

  // Return count of deactivated sessions
  const { count } = await supabase
    .from('user_sessions')
    .select('*', { count: 'exact', head: true })
    .lt('last_activity', timeoutThreshold.toISOString())

  return count || 0
}

// Session security middleware helper
export async function validateSessionMiddleware(
  request: Request,
  userId: string
): Promise<{ valid: boolean; sessionId?: string; reason?: string }> {
  const cookieStore = cookies()
  const sessionId = cookieStore.get('session_id')?.value

  if (!sessionId) {
    return { valid: false, reason: 'No session found' }
  }

  const validation = await validateSession(sessionId, request)
  
  if (!validation.valid) {
    return { valid: false, reason: validation.reason }
  }

  return { valid: true, sessionId }
}