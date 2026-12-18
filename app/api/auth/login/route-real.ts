import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    console.log('Login API - Starting request')
    
    // Check environment variables
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('Missing Supabase environment variables')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    console.log('Login API - Creating Supabase client')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        },
        db: {
          schema: 'public'
        }
      }
    )

    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Get user from database with retry logic
    console.log('Login API - Querying user from database')
    
    let user = null
    let error = null
    
    // Retry logic for database connectivity
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Database query timeout')), 15000)
        })
        
        const queryPromise = supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .eq('is_active', true)
          .maybeSingle()
        
        const result = await Promise.race([queryPromise, timeoutPromise]) as any
        user = result.data
        error = result.error
        
        if (!error && user) {
          console.log(`Login API - User found on attempt ${attempt}`)
          break
        }
        
        if (error) {
          console.log(`Login API - Attempt ${attempt} failed:`, error.message)
          if (attempt < 3) {
            await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second before retry
          }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error'
        console.log(`Login API - Attempt ${attempt} error:`, errorMessage)
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      }
    }

    console.log('Login attempt - Email:', email)
    console.log('User found:', !!user)
    console.log('User error:', error?.message)
    
    if (user) {
      console.log('User details:', {
        id: user.id,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        has_temp_password: !!user.temp_password,
        temp_password_expires: user.temp_password_expires,
        has_password_hash: !!user.password_hash
      })
    }

    if (error || !user) {
      console.log('Login failed - User not found or inactive')
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Check if user has temp password (first login scenario)
    let isValidPassword = false
    let requiresPasswordChange = false
    
    console.log('Password verification - Input password length:', password.length)
    
    if (user.temp_password && user.temp_password_expires && new Date(user.temp_password_expires) > new Date()) {
      // Verify with temporary password
      console.log('Using temp password verification')
      isValidPassword = password === user.temp_password
      requiresPasswordChange = true
      console.log('Temp password valid:', isValidPassword)
    } else {
      // Verify with regular password hash
      console.log('Using password hash verification')
      try {
        isValidPassword = await bcrypt.compare(password, user.password_hash)
        console.log('Password hash valid:', isValidPassword)
      } catch (hashError) {
        console.error('Password hash comparison error:', hashError)
        return NextResponse.json(
          { error: 'Password verification failed' },
          { status: 500 }
        )
      }
    }
    
    if (!isValidPassword) {
      console.log('Login failed - Invalid password')
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Return successful login with temp password flag
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        first_name: user.first_name,
        last_name: user.last_name,
        requires_password_change: requiresPasswordChange,
        school_id: user.school_id
      }
    })

  } catch (error) {
    console.error('Login API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
