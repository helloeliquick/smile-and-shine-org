import { createClient } from '@supabase/supabase-js'

let supabaseInstance: ReturnType<typeof createClient> | null = null
let isConfigured = false

export function getSupabase() {
  if (!supabaseInstance) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      console.warn('⚠️ Supabase environment variables not configured. App will run in limited mode.')
      console.warn('Check Vercel Settings → Environment Variables')
      isConfigured = false
      // Return a mock client that prevents app from crashing
      return createClient('https://placeholder.supabase.co', 'placeholder-key')
    }

    supabaseInstance = createClient(supabaseUrl, supabaseKey)
    isConfigured = true
  }

  return supabaseInstance
}

export const supabase = new Proxy({} as any, {
  get(_, prop) {
    return (getSupabase() as any)[prop]
  }
})

export function isSupabaseConfigured(): boolean {
  return isConfigured
}
