import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { User, AuthResponse } from '@/types/auth'

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 SUPABASE AUTH LOGIN')
    
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Create Supabase client for authentication
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Authenticate with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('Supabase auth error:', error)
      return NextResponse.json(
        { error: 'Invalid credentials', details: error.message },
        { status: 401 }
      )
    }

    console.log('✅ Supabase auth successful:', email)

    // Get user profile data
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()

    if (profileError) {
      console.error('Profile fetch error:', profileError)
      return NextResponse.json(
        { error: 'Failed to fetch user profile' },
        { status: 500 }
      )
    }

    // Check if user exists in local database for backward compatibility
    const { data: localUser, error: localError } = await createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
      .from('users')
      .select('role, first_name, last_name, school_id, password_hash')
      .eq('id', data.user.id)
      .single()

    // Return user data with role from local database if exists, otherwise from profile
    const userRole = localUser?.role || profile?.role || 'user'

    return NextResponse.json<AuthResponse>({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email || '',
        role: userRole,
        first_name: profile?.first_name || localUser?.first_name,
        last_name: profile?.last_name || localUser?.last_name,
        supabase_auth_id: data.user.id,
        school_id: profile?.school_id || localUser?.school_id,
        requires_password_change: !!(profile?.password_hash || localUser?.password_hash),
        is_active: true,
      },
    })
  } catch (error) {
    console.error('Supabase login error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    )
  }
}
