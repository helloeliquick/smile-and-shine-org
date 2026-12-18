import { createSupabaseClient } from './supabase-client'
import { AuthError } from './types'

export async function login(
  email: string,
  password: string,
): Promise<{ error?: AuthError; data?: any; success?: boolean }> {
  const supabase = createSupabaseClient()

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data.user) {
      return { error: { message: error?.message || 'Login failed' } }
    }

    // Get user profile with role
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('role, first_name, last_name')
      .eq('id', data.user.id)
      .maybeSingle()

    if (profileError) {
      // Profile fetch failed, continue with null
    }

    return { 
      success: true, 
      data: { 
        user: { 
          ...data.user, 
          role: profile?.role,
          first_name: profile?.first_name,
          last_name: profile?.last_name
        } 
      } 
    }
  } catch (err) {
    return { error: { message: 'An unexpected error occurred' } }
  }
}

export async function logout(): Promise<void> {
  const supabase = createSupabaseClient()
  await supabase.auth.signOut()
}

export async function resetPassword(email: string) {
  const supabase = createSupabaseClient()
  
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  })

  if (error) {
    return { error: { message: error.message } }
  }

  return { success: true }
}

export async function signup(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  schoolName: string,
): Promise<{ error?: AuthError; success?: boolean }> {
  const supabase = createSupabaseClient()

  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError || !authData.user) {
      return { error: { message: authError?.message || 'Signup failed' } }
    }

    // Create school
    const { data: schoolData, error: schoolError } = await supabase
      .from('schools')
      .insert({
        name: schoolName,
        address: '',
        phone: email,
        email: email,
        is_active: true,
        created_by: authData.user.id,
      })
      .select()
      .single()

    if (schoolError || !schoolData) {
      return { error: { message: 'Failed to create school' } }
    }

    // Create user profile as branch admin
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: email,
        password_hash: '', // Handled by Supabase Auth
        role: 'branch_admin', // New school owners become branch admins
        first_name: firstName,
        last_name: lastName,
        phone: '',
        is_active: true,
      })

    if (profileError) {
      return { error: { message: 'Failed to create user profile' } }
    }

    // Create branch admin assignment
    const { error: assignmentError } = await supabase
      .from('branch_admin_assignments')
      .insert({
        user_id: authData.user.id,
        school_id: schoolData.id,
        assigned_by: authData.user.id,
        is_active: true,
      })

    if (assignmentError) {
      return { error: { message: 'Failed to assign school admin' } }
    }

    return { success: true }
  } catch (err) {
    return { error: { message: 'An unexpected error occurred' } }
  }
}
