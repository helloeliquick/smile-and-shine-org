import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    
    // Debug: Log all cookies
    const allCookies = cookieStore.getAll()
    console.log('Auth check - all cookies:', allCookies.map(c => c.name))
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name) {
            const cookie = cookieStore.get(name)
            console.log(`Auth check - getting cookie ${name}:`, cookie ? 'found' : 'not found')
            return cookie?.value
          },
        },
      }
    )

    const { data: { user }, error } = await supabase.auth.getUser()
    console.log('Auth check - user result:', user ? 'User found' : 'No user', error ? error.message : 'No error')

    if (error || !user) {
      return NextResponse.json({ user: null, error: error?.message }, { status: 401 })
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, role, first_name, last_name, school_id, is_active')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      console.log('Auth check - profile error:', profileError?.message)
      return NextResponse.json({ user: null, error: profileError?.message }, { status: 401 })
    }

    if (!profile.is_active) {
      return NextResponse.json({ user: null, error: 'User inactive' }, { status: 403 })
    }

    console.log('Auth check - success for user:', profile.email, 'role:', profile.role)
    return NextResponse.json({
      user: {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        first_name: profile.first_name,
        last_name: profile.last_name,
        school_id: profile.school_id,
        is_active: profile.is_active
      }
    })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json({ user: null, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
