import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

export interface Profile {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  phone: string | null
  role: 'superadmin' | 'branch_admin' | 'teacher' | 'student' | 'parent' | 'examiner'
  school_id: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

/**
 * getCurrentProfile - Server-side helper to get authenticated user's profile
 * This derives school_id from the authenticated session, never from frontend
 * 
 * SECURITY: This is the ONLY way to get school_id in API routes
 * Frontend must NEVER control school_id for authorization
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name) {
            return cookieStore.get(name)?.value
          },
          set(name, value, options) {
            cookieStore.set(name, value, options)
          },
          remove(name, options) {
            cookieStore.set(name, '', { ...options, maxAge: 0 })
          },
        },
      }
    )

    // Get authenticated user from Supabase Auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error('getCurrentProfile: No authenticated user')
      return null
    }

    // Use service role to get user profile (bypasses RLS)
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      console.error('getCurrentProfile: Profile not found for user', user.id, profileError)
      return null
    }

    if (!profile.is_active) {
      console.error('getCurrentProfile: User profile is inactive', user.id)
      return null
    }

    return profile as Profile
  } catch (error) {
    console.error('getCurrentProfile: Error fetching profile', error)
    return null
  }
}

/**
 * requireAuth - Helper to require authentication in API routes
 * Returns profile if authenticated, throws error if not
 */
export async function requireAuth(): Promise<Profile> {
  const profile = await getCurrentProfile()
  
  if (!profile) {
    throw new Error('Unauthorized: No valid session')
  }
  
  return profile
}

/**
 * requireRole - Helper to require specific role in API routes
 * Returns profile if has required role, throws error if not
 */
export async function requireRole(allowedRoles: Profile['role'][]): Promise<Profile> {
  const profile = await requireAuth()
  
  if (!allowedRoles.includes(profile.role)) {
    throw new Error(`Forbidden: Role ${profile.role} not allowed`)
  }
  
  return profile
}

/**
 * requireSuperAdmin - Helper to require super admin role
 */
export async function requireSuperAdmin(): Promise<Profile> {
  return requireRole(['superadmin'])
}

/**
 * requireBranchAdmin - Helper to require branch admin role
 */
export async function requireBranchAdmin(): Promise<Profile> {
  return requireRole(['branch_admin'])
}

/**
 * requireSchoolIsolation - Helper to ensure user has school_id
 * Branch admins, teachers, students, parents must have school_id
 * Super admins can have null school_id (access to all schools)
 */
export async function requireSchoolIsolation(profile: Profile): Promise<string> {
  if (profile.role === 'superadmin') {
    // Super admins can access all schools, but need school_id from request
    throw new Error('Super admin must provide school_id for operations')
  }
  
  if (!profile.school_id) {
    throw new Error(`User ${profile.role} must have school_id`)
  }
  
  return profile.school_id
}

/**
 * requireActiveSchool - Helper to ensure the user's school is active
 * Branch admins, teachers, students, parents can only access active schools
 * Super admins can access all schools regardless of status
 */
export async function requireActiveSchool(profile: Profile): Promise<void> {
  if (profile.role === 'superadmin') {
    // Super admins can access all schools regardless of status
    return
  }
  
  if (!profile.school_id) {
    throw new Error(`User ${profile.role} must have school_id`)
  }
  
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  
  const { data: school, error } = await supabaseAdmin
    .from('schools')
    .select('is_active, subscription_status')
    .eq('id', profile.school_id)
    .single()
  
  if (error || !school) {
    throw new Error('School not found')
  }
  
  if (!school.is_active) {
    throw new Error('School is deactivated. Please contact the administrator.')
  }
  
  // Optionally check subscription status for non-superadmin users
  if (school.subscription_status !== 'active' && school.subscription_status !== 'pending') {
    throw new Error('School subscription is not active. Please contact the administrator.')
  }
}
