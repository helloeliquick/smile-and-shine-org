import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { addSecurityHeaders } from '@/lib/security-headers'
import { validatePassword } from '@/lib/password-security'
import { validateBody, formatZodError, changePasswordSchema } from '@/lib/validation-schemas'
import { csrfProtection } from '@/lib/csrf-protection'
import bcrypt from 'bcryptjs'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: NextRequest) {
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
    
    const body = await request.json()
    
    // Validate input using Zod schema
    const validation = validateBody(changePasswordSchema, body)
    if (!validation.success) {
      const errors = formatZodError(validation.errors!)
      const errorResponse = NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
      return addSecurityHeaders(errorResponse)
    }
    
    const { currentPassword, newPassword } = validation.data!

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
      .select('email, first_name, last_name')
      .eq('id', session.user.id)
      .single()

    if (!profile) {
      const errorResponse = NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Validate new password
    const passwordValidation = await validatePassword(newPassword, confirmPassword, {
      email: profile.email,
      firstName: profile.first_name,
      lastName: profile.last_name
    })

    if (!passwordValidation.valid) {
      const errorResponse = NextResponse.json(
        { 
          error: 'New password does not meet security requirements',
          details: passwordValidation.errors
        },
        { status: 400 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Verify current password by attempting to sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: session.user.email!,
      password: currentPassword
    })

    if (signInError) {
      const errorResponse = NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 401 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Update password using Supabase Auth
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword
    })

    if (updateError) {
      const errorResponse = NextResponse.json(
        { error: 'Failed to update password' },
        { status: 500 }
      )
      return addSecurityHeaders(errorResponse)
    }

    // Add to password history
    const newPasswordHash = await bcrypt.hash(newPassword, 12)
    await supabaseAdmin.rpc('add_password_to_history', {
      p_user_id: session.user.id,
      p_password_hash: newPasswordHash,
      p_changed_by: session.user.id,
      p_reason: 'Password change by user'
    })

    // Update profile
    await supabaseAdmin
      .from('profiles')
      .update({
        password_changed_at: new Date().toISOString(),
        force_password_change: false,
        failed_login_attempts: 0,
        account_locked_until: null
      })
      .eq('id', session.user.id)

    const successResponse = NextResponse.json({
      success: true,
      message: 'Password updated successfully'
    })
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Change password error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}