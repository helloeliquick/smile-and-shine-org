import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { authRateLimitMiddleware } from '@/lib/rate-limit'
import { addSecurityHeaders } from '@/lib/security-headers'
import { validatePassword } from '@/lib/password-security'
import { validateBody, formatZodError, signupSchema } from '@/lib/validation-schemas'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting first
    const rateLimitResponse = await authRateLimitMiddleware(request, 'signup')
    if (rateLimitResponse) {
      return addSecurityHeaders(rateLimitResponse)
    }
    
    const supabase = await createClient()
    const body = await request.json()
    
    // Validate input using Zod schema
    const validation = validateBody(signupSchema, body)
    if (!validation.success) {
      const errors = formatZodError(validation.errors!)
      const response = NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
      return addSecurityHeaders(response)
    }
    
    const { 
      email, 
      password, 
      role,
      first_name,
      last_name,
      phone,
      school_id 
    } = validation.data!

    const validRoles = ['super_admin', 'branch_admin', 'teacher', 'student', 'parent']
    if (!validRoles.includes(role)) {
      const response = NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      )
      return addSecurityHeaders(response)
    }

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Create user in Supabase Auth first
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login`,
      },
    })

    if (authError && !authError.message.includes('User already registered')) {
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      )
    }

    // Create user in database
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: authData.user?.id,
        email,
        password_hash: passwordHash,
        role,
        first_name: first_name || null,
        last_name: last_name || null,
        phone: phone || null,
        is_active: true,
      })
      .select()
      .maybeSingle()

    if (userError) {
      // Rollback auth user creation if database insert fails
      if (authData.user?.id) {
        await supabase.auth.admin.deleteUser(authData.user.id)
      }
      return NextResponse.json(
        { error: userError.message },
        { status: 500 }
      )
    }

    // Create role-specific profile if needed
    if (role !== 'super_admin' && school_id) {
      let profileError = null

      switch (role) {
        case 'branch_admin':
          const { error: branchError } = await supabase
            .from('branch_admin_assignments')
            .insert({
              user_id: userData.id,
              school_id,
              assigned_by: userData.id,
              is_active: true,
            })
          profileError = branchError
          break

        case 'teacher':
          const { error: teacherError } = await supabase
            .from('teachers')
            .insert({
              user_id: userData.id,
              school_id,
              employee_id: `EMP${Date.now()}`,
              is_active: true,
            })
          profileError = teacherError
          break

        case 'student':
          const { error: studentError } = await supabase
            .from('students')
            .insert({
              user_id: userData.id,
              school_id,
              student_id: `STU${Date.now()}`,
              is_active: true,
            })
          profileError = studentError
          break

        case 'parent':
          const { error: parentError } = await supabase
            .from('parents')
            .insert({
              user_id: userData.id,
              school_id,
              is_active: true,
            })
          profileError = parentError
          break
      }

      if (profileError) {
        // Don't fail the signup, just continue
      }
    }

    const successResponse = NextResponse.json({
      success: true,
      message: 'User created successfully',
      user: {
        id: userData.id,
        email: userData.email,
        role: userData.role,
        first_name: userData.first_name,
        last_name: userData.last_name,
      }
    }, { status: 201 })
    
    return addSecurityHeaders(successResponse)

  } catch (error) {
    console.error('Signup error:', error)
    const errorResponse = NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}
