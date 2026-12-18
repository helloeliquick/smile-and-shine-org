import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      console.error('Auth error:', authError)
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing required environment variables')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    // Get user role from profiles table - use service role to bypass RLS
    const { createClient: createServiceClient } = await import('@supabase/supabase-js')
    const serviceSupabase = createServiceClient(
      supabaseUrl,
      supabaseServiceKey
    )
    
    const { data: userData, error: profileError } = await serviceSupabase
      .from('profiles')
      .select('role, first_name, last_name, phone, email, created_at')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) {
      console.error('Profile fetch error:', profileError)
      return NextResponse.json(
        { error: 'Failed to fetch profile' },
        { status: 500 }
      )
    }

    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // For super admins and examiners, return the profile data directly
    if (userData.role === 'super_admin' || userData.role === 'examiner' || userData.role === 'superadmin') {
      return NextResponse.json({
        success: true,
        profile: {
          id: user.id,
          email: user.email,
          first_name: userData.first_name,
          last_name: userData.last_name,
          phone: userData.phone,
          created_at: userData.created_at,
          school: '',
          employment_status: '',
          subject: '',
          grade: ''
        }
      })
    }

    let profile = null
    let error = null

    // Fetch profile based on user role
    switch (userData.role) {
      case 'teacher':
        ({ data: profile, error } = await supabase
          .from('teachers')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle())
        break
      case 'student':
        ({ data: profile, error } = await supabase
          .from('students')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle())
        break
      case 'parent':
        ({ data: profile, error } = await supabase
          .from('parents')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle())
        break
      case 'branch_admin':
        // For branch admins, get their school assignment
        ({ data: profile, error } = await supabase
          .from('branch_admin_assignments')
          .select('*, schools(*)')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .maybeSingle())
        break
      default:
        return NextResponse.json(
          { error: 'Invalid user role' },
          { status: 400 }
        )
    }

    if (error) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        ...profile
      }
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user role from profiles table
    const { data: userData } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    let data = null
    let error = null

    // Update profile based on user role
    switch (userData.role) {
      case 'teacher':
        ({ data, error } = await supabase
          .from('teachers')
          .update({
            ...body,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .select()
          .maybeSingle())
        break
      case 'student':
        ({ data, error } = await supabase
          .from('students')
          .update({
            ...body,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .select()
          .maybeSingle())
        break
      case 'parent':
        ({ data, error } = await supabase
          .from('parents')
          .update({
            ...body,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .select()
          .maybeSingle())
        break
      case 'super_admin':
      case 'superadmin':
      case 'examiner':
        // For super admins and examiners, update the profiles table directly
        // Note: school, employment_status, subject, grade columns don't exist in profiles table yet
        ({ data, error } = await serviceSupabase
          .from('profiles')
          .update({
            phone: body.phone,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id)
          .select()
          .maybeSingle())
        break
      default:
        return NextResponse.json(
          { error: 'Profile updates not supported for this role' },
          { status: 400 }
        )
    }

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      profile: data
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
