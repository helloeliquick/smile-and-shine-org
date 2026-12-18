import { NextResponse, NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { authRateLimitMiddleware } from '@/lib/rate-limit'
import { addSecurityHeaders } from '@/lib/security-headers'
import { validateBody, formatZodError, forgotPasswordSchema } from '@/lib/validation-schemas'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting first
    const rateLimitResponse = await authRateLimitMiddleware(request, 'forgotPassword')
    if (rateLimitResponse) {
      return addSecurityHeaders(rateLimitResponse)
    }
    
    const body = await request.json()
    
    // Validate input using Zod schema
    const validation = validateBody(forgotPasswordSchema, body)
    if (!validation.success) {
      const errors = formatZodError(validation.errors!)
      const response = NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
      return addSecurityHeaders(response)
    }
    
    const { email } = validation.data!

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Check if user exists in any of the custom tables
    const { data: teacher } = await supabaseAdmin
      .from('teachers')
      .select('id, email')
      .eq('email', email)
      .single()

    const { data: student } = await supabaseAdmin
      .from('students')
      .select('id, email')
      .eq('email', email)
      .single()

    const { data: parent } = await supabaseAdmin
      .from('parents')
      .select('id, email')
      .eq('email', email)
      .single()

    const { data: branchAdmin } = await supabaseAdmin
      .from('users')
      .select('id, email')
      .eq('email', email)
      .eq('role', 'branch_admin')
      .single()

    const user = teacher || student || parent || branchAdmin

    console.log('Forgot password request for:', email)
    console.log('User found:', !!user, 'Type:', teacher ? 'teacher' : student ? 'student' : parent ? 'parent' : branchAdmin ? 'branch_admin' : 'none')

    if (!user) {
      console.log('User not found in any table')
      // Don't reveal if user exists for security
      const response = NextResponse.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been sent.'
      })
      return addSecurityHeaders(response)
    }

    // Check if user has Supabase Auth account
    const { data: authUsers } = await supabaseAdmin.auth.admin.listUsers()
    const existingAuthUser = authUsers.users.find(u => u.email === email)

    console.log('Existing auth user:', !!existingAuthUser)

    if (!existingAuthUser) {
      console.log('Creating Supabase Auth user for:', email)
      // Create Supabase Auth user for password reset
      const { data: authData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: user.email,
        email_confirm: true,
        user_metadata: {
          original_id: user.id
        }
      })

      if (createError) {
        console.error('Failed to create auth user for password reset:', createError)
        return NextResponse.json({
          success: true,
          message: 'If an account with this email exists, a password reset link has been sent.'
        })
      }
      console.log('Auth user created successfully:', authData.user?.id)
    }

    // Now send password reset email
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    console.log('Sending password reset email to:', email)
    console.log('Redirect URL:', `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password`)

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password`
    })

    console.log('Password reset result:', { error: error?.message, data })

    if (error) {
      console.error('Password reset error:', error)
      const response = NextResponse.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been sent.'
      })
      return addSecurityHeaders(response)
    }

    const successResponse = NextResponse.json({
      success: true,
      message: 'If an account with this email exists, a password reset link has been sent.'
    })
    
    return addSecurityHeaders(successResponse)

  } catch (error) {
    console.error('Forgot password error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}
