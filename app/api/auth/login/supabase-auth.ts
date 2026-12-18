import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    console.log('Supabase Auth Login - Starting request')
    
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Create Supabase client for auth
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options),
              )
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      }
    )

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      console.log('Supabase Auth Error:', authError.message)
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    if (!authData.user || !authData.session) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      )
    }

    console.log('Supabase Auth Success - User ID:', authData.user.id)

    // Get user profile from our database
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single()

    if (profileError || !userProfile) {
      console.log('Profile lookup error:', profileError?.message)
      // Sign out the user if profile doesn't exist
      await supabase.auth.signOut()
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 401 }
      )
    }

    console.log('Profile found:', userProfile.role)

    // Update the mapping if needed
    if (!userProfile.supabase_auth_id) {
      await supabase
        .from('users')
        .update({ supabase_auth_id: authData.user.id })
        .eq('id', userProfile.id)
    }

    // Return success with user data
    return NextResponse.json({
      success: true,
      user: {
        id: userProfile.id,
        email: userProfile.email,
        role: userProfile.role,
        first_name: userProfile.first_name,
        last_name: userProfile.last_name,
        requires_password_change: !!userProfile.temp_password,
        school_id: userProfile.school_id,
        supabase_auth_id: authData.user.id
      }
    })

  } catch (error) {
    console.error('Supabase Auth login error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
