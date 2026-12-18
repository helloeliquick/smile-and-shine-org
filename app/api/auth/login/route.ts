import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { User, AuthResponse } from '@/types/auth'
import { logActivity } from '@/lib/activity-tracker'
import { authRateLimitMiddleware, getClientIP } from '@/lib/rate-limit'
import { addSecurityHeaders } from '@/lib/security-headers'
import { validatePassword, requiresPasswordChange as checkPasswordChangeRequired } from '@/lib/password-security'
import { createSession, validateSessionMiddleware } from '@/lib/session-security'
import { requiresTwoFA, initiateTwoFA, verifyTwoFA, isDeviceTrusted, addTrustedDevice } from '@/lib/two-factor-auth'
import { performRiskBasedAuth } from '@/lib/risk-based-auth'
import { getDeviceFingerprint, getUserAgent } from '@/lib/session-security'
import { validateBody, formatZodError } from '@/lib/validation-schemas'
import { loginSchema } from '@/lib/validation-schemas'
import { sanitizeString } from '@/lib/input-sanitization'
import { logLoginSuccess, logLoginFailure } from '@/lib/security-alerting'
import { SecurityEventType, SecuritySeverity, logSecurityEvent } from '@/lib/security-alerting'
// import { sessionActivityLogger } from '@/lib/session-activity-logger'
import crypto from 'crypto'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 ENHANCED AUTH LOGIN')
    
    // Apply rate limiting first
    const rateLimitResponse = await authRateLimitMiddleware(request, 'login')
    if (rateLimitResponse) {
      return addSecurityHeaders(rateLimitResponse)
    }
    
    const body = await request.json()
    
    // Validate input using Zod schema
    const validation = validateBody(loginSchema, body)
    if (!validation.success) {
      const errors = formatZodError(validation.errors!)
      const response = NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
      return addSecurityHeaders(response)
    }
    
    const { email, password, otpCode } = validation.data!

    // Create Supabase SSR client to handle cookies properly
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

    // Authenticate with Supabase Auth
    console.log('Attempting Supabase Auth login for:', email)
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('Supabase auth error:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      
      // Log login failure
      await logLoginFailure(
        email,
        getClientIP(request),
        getUserAgent(request),
        error.message
      )
      
      // Check if this is a legacy user without Supabase Auth
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )
      
      // Check for legacy teacher
      const { data: teacher } = await supabaseAdmin
        .from('teachers')
        .select('*')
        .eq('email', email)
        .single()
      
      if (teacher) {
        console.log('Found teacher in teachers table:', teacher.email)
        
        // Check if teacher already has a profile
        const { data: existingProfile } = await supabaseAdmin
          .from('profiles')
          .select('*')
          .eq('id', teacher.id)
          .single()
        
        if (existingProfile) {
          // Teacher has profile, try to create Supabase Auth session
          console.log('Teacher has profile, creating Supabase Auth session...')
          
          // Create Supabase Auth user if doesn't exist
          const { data: authUser } = await supabaseAdmin.auth.admin.listUsers()
          const existingAuthUser = authUser.users.find(u => u.email === email)
          
          if (!existingAuthUser) {
            console.log('Creating Supabase Auth user for teacher...')
            const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
              email: teacher.email,
              password: password,
              email_confirm: true,
              user_metadata: {
                role: 'teacher',
                school_id: teacher.school_id,
                is_active: true
              }
            })
            
            if (authError) {
              console.error('Failed to create auth user for teacher:', authError)
              return NextResponse.json(
                { error: 'Invalid credentials', details: 'Account setup failed' },
                { status: 401 }
              )
            }
            
            // Update teacher record with new ID
            await supabaseAdmin
              .from('teachers')
              .update({ id: authData.user.id })
              .eq('id', teacher.id)
            
            // Update profile ID
            await supabaseAdmin
              .from('profiles')
              .update({ id: authData.user.id })
              .eq('id', teacher.id)
          }
          
          // Now try to sign in with the password
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          })
          
          if (signInError) {
            console.error('Sign in error after account setup:', signInError)
            return NextResponse.json(
              { error: 'Invalid credentials', details: 'Password incorrect' },
              { status: 401 }
            )
          }
          
          // Get updated profile
          const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', signInData.user.id)
            .single()
          
          if (!profile) {
            return NextResponse.json(
              { error: 'Failed to fetch user profile' },
              { status: 500 }
            )
          }
          
          // Log login activity
          await logActivity({
            user_id: signInData.user.id,
            user_email: signInData.user.email || '',
            user_role: profile.role,
            activity_type: 'login',
            activity_description: 'Teacher logged in successfully',
            school_id: profile.school_id || null,
            metadata: {}
          })
          
          return NextResponse.json<AuthResponse>({
            success: true,
            user: {
              id: signInData.user.id,
              email: signInData.user.email || '',
              role: profile.role,
              first_name: profile.first_name || null,
              last_name: profile.last_name || null,
              supabase_auth_id: signInData.user.id,
              school_id: profile.school_id || null,
              requires_password_change: false,
              is_active: true
            },
          }, {
            headers: response.headers
          })
        } else {
          // Teacher doesn't have profile, create one and Supabase Auth
          console.log('Teacher has no profile, creating profile and Supabase Auth...')
          
          const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: teacher.email,
            password: password,
            email_confirm: true,
            user_metadata: {
              role: 'teacher',
              school_id: teacher.school_id,
              is_active: true
            }
          })
          
          if (authError) {
            console.error('Failed to create auth user for teacher:', authError)
            return NextResponse.json(
              { error: 'Invalid credentials', details: 'Account setup failed' },
              { status: 401 }
            )
          }
          
          // Create profile
          const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .insert({
              id: authData.user.id,
              email: teacher.email,
              role: 'teacher',
              first_name: teacher.first_name,
              last_name: teacher.last_name,
              school_id: teacher.school_id,
              is_active: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
          
          if (profileError) {
            console.error('Failed to create profile for teacher:', profileError)
          }
          
          // Update teacher record with new ID
          await supabaseAdmin
            .from('teachers')
            .update({ id: authData.user.id })
            .eq('id', teacher.id)
          
          // Sign in
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          })
          
          if (signInError) {
            return NextResponse.json(
              { error: 'Invalid credentials', details: 'Password incorrect' },
              { status: 401 }
            )
          }
          
          // Log login activity
          await logActivity({
            user_id: signInData.user.id,
            user_email: signInData.user.email || '',
            user_role: 'teacher',
            activity_type: 'login',
            activity_description: 'Teacher logged in successfully',
            school_id: teacher.school_id || null,
            metadata: {}
          })
          
          return NextResponse.json<AuthResponse>({
            success: true,
            user: {
              id: signInData.user.id,
              email: signInData.user.email || '',
              role: 'teacher',
              first_name: teacher.first_name || null,
              last_name: teacher.last_name || null,
              supabase_auth_id: signInData.user.id,
              school_id: teacher.school_id || null,
              requires_password_change: false,
              is_active: true
            },
          }, {
            headers: response.headers
          })
        }
      }
      
      // Check for student in students table - allow direct login
      const { data: student } = await supabaseAdmin
        .from('students')
        .select('*')
        .eq('email', email)
        .single()
      
      if (student) {
        console.log('Found student in students table:', student.email)
        
        // Check if student has a profile
        const { data: existingProfile } = await supabaseAdmin
          .from('profiles')
          .select('*')
          .eq('id', student.id)
          .single()
        
        if (existingProfile) {
          // Student has profile, try to create Supabase Auth session
          console.log('Student has profile, creating Supabase Auth session...')
          
          // Create Supabase Auth user if doesn't exist
          const { data: authUser } = await supabaseAdmin.auth.admin.listUsers()
          const existingAuthUser = authUser.users.find(u => u.email === email)
          
          if (!existingAuthUser) {
            console.log('Creating Supabase Auth user for student...')
            const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
              email: student.email,
              password: password,
              email_confirm: true,
              user_metadata: {
                role: 'student',
                school_id: student.school_id,
                is_active: true
              }
            })
            
            if (authError) {
              console.error('Failed to create auth user for student:', authError)
              return NextResponse.json(
                { error: 'Invalid credentials', details: 'Account setup failed' },
                { status: 401 }
              )
            }
            
            // Update student record with new ID
            await supabaseAdmin
              .from('students')
              .update({ id: authData.user.id })
              .eq('id', student.id)
            
            // Update profile ID
            await supabaseAdmin
              .from('profiles')
              .update({ id: authData.user.id })
              .eq('id', student.id)
          }
          
          // Now try to sign in with the password
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          })
          
          if (signInError) {
            console.error('Sign in error after account setup:', signInError)
            return NextResponse.json(
              { error: 'Invalid credentials', details: 'Password incorrect' },
              { status: 401 }
            )
          }
          
          // Get updated profile
          const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', signInData.user.id)
            .single()
          
          if (!profile) {
            return NextResponse.json(
              { error: 'Failed to fetch user profile' },
              { status: 500 }
            )
          }
          
          // Log login activity
          await logActivity({
            user_id: signInData.user.id,
            user_email: signInData.user.email || '',
            user_role: profile.role,
            activity_type: 'login',
            activity_description: 'Student logged in successfully',
            school_id: profile.school_id || null,
            metadata: {}
          })
          
          return NextResponse.json<AuthResponse>({
            success: true,
            user: {
              id: signInData.user.id,
              email: signInData.user.email || '',
              role: profile.role,
              first_name: profile.first_name || null,
              last_name: profile.last_name || null,
              supabase_auth_id: signInData.user.id,
              school_id: profile.school_id || null,
              requires_password_change: false,
              is_active: true
            },
          }, {
            headers: response.headers
          })
        } else {
          // Student doesn't have profile, create one and Supabase Auth
          console.log('Student has no profile, creating profile and Supabase Auth...')
          
          const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: student.email,
            password: password,
            email_confirm: true,
            user_metadata: {
              role: 'student',
              school_id: student.school_id,
              is_active: true
            }
          })
          
          if (authError) {
            console.error('Failed to create auth user for student:', authError)
            return NextResponse.json(
              { error: 'Invalid credentials', details: 'Account setup failed' },
              { status: 401 }
            )
          }
          
          // Create profile
          const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .insert({
              id: authData.user.id,
              email: student.email,
              role: 'student',
              first_name: student.first_name,
              last_name: student.last_name,
              school_id: student.school_id,
              is_active: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
          
          if (profileError) {
            console.error('Failed to create profile for student:', profileError)
          }
          
          // Update student record with new ID
          await supabaseAdmin
            .from('students')
            .update({ id: authData.user.id })
            .eq('id', student.id)
          
          // Sign in
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          })
          
          if (signInError) {
            return NextResponse.json(
              { error: 'Invalid credentials', details: 'Password incorrect' },
              { status: 401 }
            )
          }
          
          // Log login activity
          await logActivity({
            user_id: signInData.user.id,
            user_email: signInData.user.email || '',
            user_role: 'student',
            activity_type: 'login',
            activity_description: 'Student logged in successfully',
            school_id: student.school_id || null,
            metadata: {}
          })
          
          return NextResponse.json<AuthResponse>({
            success: true,
            user: {
              id: signInData.user.id,
              email: signInData.user.email || '',
              role: 'student',
              first_name: student.first_name || null,
              last_name: student.last_name || null,
              supabase_auth_id: signInData.user.id,
              school_id: student.school_id || null,
              requires_password_change: false,
              is_active: true
            },
          }, {
            headers: response.headers
          })
        }
      }
      
      return NextResponse.json(
        { error: 'Invalid credentials', details: error.message },
        { status: 401 }
      )
    }

    console.log('✅ Supabase auth successful:', email)

    // Get user profile data from canonical profiles table using service role
    // RLS policies are now properly fixed, but use service role to ensure profile access
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()

    if (profileError || !profile) {
      console.error('Profile fetch error:', profileError)
      return NextResponse.json(
        { error: 'Failed to fetch user profile' },
        { status: 500 }
      )
    }

    if (!profile.is_active) {
      console.error('User profile is inactive:', data.user.id)
      const response = NextResponse.json(
        { error: 'User account is inactive' },
        { status: 403 }
      )
      return addSecurityHeaders(response)
    }

    // Check if account is locked due to failed attempts
    if (profile.account_locked_until && new Date(profile.account_locked_until) > new Date()) {
      console.error('User account is locked:', data.user.id)
      const response = NextResponse.json(
        { 
          error: 'Account temporarily locked due to too many failed login attempts',
          locked_until: profile.account_locked_until
        },
        { status: 423 }
      )
      return addSecurityHeaders(response)
    }

    // Validate password policy (DISABLED for now to allow login with existing passwords)
    // const passwordValidation = await validatePassword(password, password, {
    //   email: profile.email,
    //   firstName: profile.first_name,
    //   lastName: profile.last_name
    // })

    // if (!passwordValidation.valid) {
    //   console.error('Password policy violation:', passwordValidation.errors)
    //   const response = NextResponse.json(
    //     { 
    //       error: 'Password does not meet security requirements',
    //       details: passwordValidation.errors
    //     },
    //     { status: 400 }
    //   )
    //   return addSecurityHeaders(response)
    // }

    // Perform risk-based authentication (DISABLED for now)
    // const riskAssessment = await performRiskBasedAuth(data.user.id, request)
    const riskAssessment = { allowed: true, riskLevel: 'low' }

    if (!riskAssessment.allowed) {
      const response = NextResponse.json(
        { error: riskAssessment.message },
        { status: 403 }
      )
      return addSecurityHeaders(response)
    }

    // Check if 2FA is required (DISABLED for now)
    const requires2FA = false // requiresTwoFA(profile.role)
    const deviceFingerprint = getDeviceFingerprint(getUserAgent(request))
    const isTrustedDevice = true // await isDeviceTrusted(data.user.id, deviceFingerprint)

    // 2FA is required if: role requires it OR high risk OR new device (DISABLED)
    const needs2FA = false // requires2FA || riskAssessment.riskLevel !== 'low' || !isTrustedDevice

    if (needs2FA && !otpCode) {
      // Initiate 2FA flow
      const twoFAResult = await initiateTwoFA(data.user.id, profile.email, profile.first_name)

      if (!twoFAResult.success) {
        const response = NextResponse.json(
          { error: twoFAResult.message },
          { status: 500 }
        )
        return addSecurityHeaders(response)
      }

      const response = NextResponse.json({
        success: false,
        requires2FA: true,
        message: 'Two-factor authentication required. Check your email for verification code.',
        riskLevel: riskAssessment.riskLevel
      })
      return addSecurityHeaders(response)
    }

    // If 2FA code provided, verify it (DISABLED)
    if (needs2FA && otpCode) {
      const twoFAVerification = await verifyTwoFA(data.user.id, otpCode)

      if (!twoFAVerification.success) {
        // Track failed attempt using existing supabaseAdmin (DISABLED - function doesn't exist yet)
        // await supabaseAdmin.rpc('track_failed_login', { p_user_id: data.user.id })

        // Log 2FA verification failure
        await logSecurityEvent({
          eventType: SecurityEventType.TWO_FA_VERIFICATION_FAILURE,
          severity: SecuritySeverity.MEDIUM,
          userId: data.user.id,
          userEmail: profile.email,
          userRole: profile.role,
          ipAddress: getClientIP(request),
          userAgent: getUserAgent(request),
          details: { reason: twoFAVerification.message },
          timestamp: new Date().toISOString(),
        })

        const response = NextResponse.json(
          { error: twoFAVerification.message },
          { status: 401 }
        )
        return addSecurityHeaders(response)
      }

      // Add trusted device if not already trusted
      if (!isTrustedDevice) {
        await addTrustedDevice(data.user.id, deviceFingerprint, 'Current Device')
      }
    }

    // Create secure session (DISABLED - table doesn't exist yet)
    // const sessionId = await createSession(data.user.id, request)
    const sessionId = 'disabled'

    // Create session record in user_sessions table for real-time tracking
    try {
      const clientIP = getClientIP(request)
      const userAgent = getUserAgent(request)
      const deviceInfo = `${userAgent} | ${clientIP}`

      await supabaseAdmin
        .from('user_sessions')
        .insert({
          user_id: data.user.id,
          ip_address: clientIP,
          user_agent: userAgent,
          device_info: deviceInfo,
          is_active: true,
          created_at: new Date().toISOString(),
          last_activity: new Date().toISOString(),
          session_data: {
            login_time: new Date().toISOString(),
            risk_level: riskAssessment.riskLevel
          }
        })
      console.log('✅ Session record created for user:', data.user.id)
    } catch (sessionError) {
      console.error('Failed to create session record:', sessionError)
      // Don't fail login if session creation fails
    }

    // Reset failed login attempts on successful login (DISABLED - function doesn't exist yet)
    // await supabaseAdmin.rpc('reset_failed_login_attempts', { p_user_id: data.user.id })

    // Auto-fix role for known admin emails (prevention measure)
    const knownAdminEmails = ['plimoteta@gmail.com', 'admin@eliquick.com', 'superadmin@eliquick.com']
    if (knownAdminEmails.includes(email.toLowerCase()) && profile.role !== 'superadmin') {
      console.warn(`⚠️  Role mismatch detected for known admin email: ${email}. Current role: ${profile.role}. Auto-fixing to superadmin.`)
      
      const { error: updateError } = await supabaseAdmin
        .from('profiles')
        .update({ role: 'superadmin' })
        .eq('id', data.user.id)
      
      if (!updateError) {
        console.log(`✅ Role auto-fixed to superadmin for: ${email}`)
        profile.role = 'superadmin' // Update local profile object
      } else {
        console.error('Failed to auto-fix role:', updateError)
      }
    }

    // Check if user needs to change password
    const userRequiresPasswordChange = checkPasswordChangeRequired(profile)

    // Log login activity
    await logActivity({
      user_id: data.user.id,
      user_email: data.user.email || '',
      user_role: profile.role,
      activity_type: 'login',
      activity_description: 'User logged in successfully',
      school_id: profile.school_id || null,
      metadata: { 
        requires_password_change: userRequiresPasswordChange,
        risk_level: riskAssessment.riskLevel,
        session_id: sessionId
      }
    })

    // Return response with cookies set
    const successResponse = NextResponse.json<AuthResponse>({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email || '',
        role: profile.role,
        first_name: profile.first_name || null,
        last_name: profile.last_name || null,
        supabase_auth_id: data.user.id,
        school_id: profile.school_id || null,
        requires_password_change: userRequiresPasswordChange,
        is_active: profile.is_active
      },
    }, {
      headers: response.headers
    })
    
    // Log successful login
    await logLoginSuccess(
      data.user.id,
      data.user.email || '',
      profile.role,
      getClientIP(request),
      getUserAgent(request),
      riskAssessment.riskLevel
    )
    
    // Log session activity for real-time tracking (DISABLED - table doesn't exist yet)
    // await sessionActivityLogger.logLogin(
    //   data.user.id,
    //   getClientIP(request),
    //   getUserAgent(request),
    //   riskAssessment.riskLevel
    // )
    
    return addSecurityHeaders(successResponse)
  } catch (error) {
    console.error('Supabase login error:', error)

    // Log login failure
    const email = body?.email || 'unknown'
    await logLoginFailure(
      email,
      getClientIP(request),
      getUserAgent(request),
      error instanceof Error ? error.message : 'Unknown error'
    )
    
    const errorResponse = NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
    return addSecurityHeaders(errorResponse)
  }
}
