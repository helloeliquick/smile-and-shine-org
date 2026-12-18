import { supabase } from './simple-auth'

// Export the singleton client to prevent multiple instances
export { supabase }

// For backward compatibility - returns the singleton instance
export function createSupabaseClient() {
  return supabase
}
