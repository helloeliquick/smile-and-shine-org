import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { addSecurityHeaders } from '@/lib/security-headers'
import { getUserSessions, terminateSession } from '@/lib/session-security'
import { csrfProtection } from '@/lib/csrf-protection'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  try {
    const requestUrl = new URL(request.url)
    const response = NextResponse.json({ success: true })
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name) {
            return request.cookies.get(name)?.value
          },
          set(name, value, options) {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          },
          remove(name, options) {
            request.cookies.delete(name)
            response.cookies.delete(name)
          },
        },
      }
    )

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      const errorResponse = NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Get user sessions
    const sessions = await getUserSessions(session.user.id)

    const successResponse = NextResponse.json({
      success: true,
      sessions
    })
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Get sessions error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Validate CSRF token for state-changing operation
    const csrfValidation = await csrfProtection(request)
    if (!csrfValidation.valid) {
      const errorResponse = NextResponse.json(
        { error: 'CSRF validation failed', details: csrfValidation.error },
        { status: 403 }
      )
      return addSecurityHeaders(errorResponse)
    }
    
    const { sessionId } = await request.json()

    if (!sessionId) {
      const errorResponse = NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      )
      return addSecurityHeaders(errorResponse)
    }

    const requestUrl = new URL(request.url)
    const response = NextResponse.json({ success: true })
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name) {
            return request.cookies.get(name)?.value
          },
          set(name, value, options) {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          },
          remove(name, options) {
            request.cookies.delete(name)
            response.cookies.delete(name)
          },
        },
      }
    )

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      const errorResponse = NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Revoke the session
    await terminateSession(sessionId)

    const successResponse = NextResponse.json({
      success: true,
      message: 'Session revoked successfully'
    })
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Revoke session error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}