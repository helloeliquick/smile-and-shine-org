import { createClient } from './supabase-server'
import { AuthError } from './types'

export async function getSession() {
  const supabase = await createClient()
  const { data: { session }, error } = await supabase.auth.getSession()
  
  if (error) {
    console.error('Session error:', error)
    return null
  }
  
  return session
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }
  
  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()
  
  return {
    user,
    profile
  }
}

export async function signup(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  schoolName: string,
): Promise<{ error?: AuthError; success?: boolean }> {
  const supabase = await createClient()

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
        country: '',
        state: '',
        address: '',
        phone: email,
        subscription_plan: 'free',
      })
      .select()
      .maybeSingle()

    if (schoolError || !schoolData) {
      return { error: { message: 'Failed to create school' } }
    }

    // Create profile as admin/teacher
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: authData.user.id,
        school_id: schoolData.id,
        role: 'teacher',
        first_name: firstName,
        last_name: lastName,
        email,
      })

    if (profileError) {
      return { error: { message: 'Failed to create profile' } }
    }

    return { success: true }
  } catch (err) {
    return { error: { message: 'An unexpected error occurred' } }
  }
}

export async function login(
  email: string,
  password: string,
): Promise<{ error?: AuthError; success?: boolean }> {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data.user) {
      return { error: { message: error?.message || 'Login failed' } }
    }

    return { success: true }
  } catch (err) {
    return { error: { message: 'An unexpected error occurred' } }
  }
}

export async function logout(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
}

export async function resetPassword(email: string) {
  const supabase = await createClient()
  
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  })

  if (error) {
    return { error: { message: error.message } }
  }

  return { success: true }
}
