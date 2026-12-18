import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { addSecurityHeaders } from '@/lib/security-headers'
import { initiateTwoFA, verifyTwoFA, disableTwoFA } from '@/lib/two-factor-auth'
import { validateBody, formatZodError, twoFactorVerifySchema } from '@/lib/validation-schemas'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: NextRequest) {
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

    // Get user profile
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('email, first_name, role')
      .eq('id', session.user.id)
      .single()

    if (!profile) {
      const errorResponse = NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Initiate 2FA setup
    const twoFAResult = await initiateTwoFA(session.user.id, profile.email, profile.first_name)

    if (!twoFAResult.success) {
      const errorResponse = NextResponse.json(
        { error: twoFAResult.message },
        { status: 500 }
      )
      return addSecurityHeaders(errorResponse)
    }

    const successResponse = NextResponse.json({
      success: true,
      message: 'Two-factor authentication code sent to your email'
    })
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Initiate 2FA error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input using Zod schema
    const validation = validateBody(twoFactorVerifySchema, body)
    if (!validation.success) {
      const errors = formatZodError(validation.errors!)
      const errorResponse = NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
      return addSecurityHeaders(errorResponse)
    }
    
    const { otpCode } = validation.data!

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

    // Verify 2FA code
    const twoFAVerification = await verifyTwoFA(session.user.id, otpCode)

    if (!twoFAVerification.success) {
      const errorResponse = NextResponse.json(
        { error: twoFAVerification.message },
        { status: 401 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Enable 2FA for user
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    await supabaseAdmin
      .from('profiles')
      .update({
        two_factor_enabled: true,
        last_2fa_verification: new Date().toISOString()
      })
      .eq('id', session.user.id)

    const successResponse = NextResponse.json({
      success: true,
      message: 'Two-factor authentication enabled successfully'
    })
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Verify 2FA error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}

export async function DELETE(request: NextRequest) {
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

    // Disable 2FA for user
    const result = await disableTwoFA(session.user.id)

    if (!result.success) {
      const errorResponse = NextResponse.json(
        { error: result.message },
        { status: 500 }
      )
      return addSecurityHeaders(errorResponse)
    }

    const successResponse = NextResponse.json({
      success: true,
      message: 'Two-factor authentication disabled successfully'
    })
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Disable 2FA error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}