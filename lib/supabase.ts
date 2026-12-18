import { createClient } from '@supabase/supabase-js'

// Import the singleton client from simple-auth to ensure single instance
export { supabase } from './simple-auth'

// For admin operations (server-side only)
export const supabaseAdmin = (() => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  // Only create admin client if both variables are available (server-side)
  if (supabaseUrl && serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey)
  }
  
  return null
})()

// Helper functions for common operations
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) throw error
  return user
}

export async function getUserRole(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  return data?.role
}

export async function getUserSchool(userId: string) {
  const { data, error } = await supabase
    .rpc('get_user_school_id', { user_uuid: userId })
  
  if (error) throw error
  return data
}
