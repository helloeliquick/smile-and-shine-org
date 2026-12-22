'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { createClient } from '@supabase/supabase-js'

interface UserProfile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: 'super_admin' | 'staff' | 'member' | 'volunteer'
  staff_role: string | null
  status: 'active' | 'inactive' | 'pending' | 'suspended'
  profile_image_url: string | null
  bio: string | null
  skills: string[] | null
  availability: string | null
  membership_category: string | null
  date_joined: string
  last_login: string | null
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  supabase: any
  login: (email: string, password: string) => Promise<{ error?: { message: string } | undefined; success?: boolean | undefined }>
  signup: (email: string, password: string, userData: any) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: Partial<UserProfile>) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Create Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function SmileAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch user profile from database
  const fetchProfile = async (userId: string) => {
    try {
      console.log('Fetching profile for user:', userId)
      const { data: userProfile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.error('Error fetching profile:', error)
        console.error('Error details:', error.message, error.code, error.hint)
        setProfile(null)
        return
      }

      if (userProfile) {
        console.log('Profile found:', userProfile)
        setProfile(userProfile as UserProfile)
      } else {
        console.log('No profile found for user')
        setProfile(null)
      }
    } catch (error) {
      console.error('Error in fetchProfile:', error)
      setProfile(null)
    }
  }

  // Handle auth state changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)

        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }

        setLoading(false)
      }
    )

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null)

      if (session?.user) {
        await fetchProfile(session.user.id)
      }

      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email: string, password: string): Promise<{ error?: { message: string }; success?: boolean }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { error: { message: error.message }, success: false }
      }

      if (data.user) {
        setUser(data.user)
        await fetchProfile(data.user.id)
        return { success: true }
      }

      return { error: { message: 'Login failed' }, success: false }
    } catch (error) {
      return { error: { message: 'An unexpected error occurred' }, success: false }
    }
  }

  const signup = async (email: string, password: string, userData: any) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData
        }
      })

      if (error) throw error

      // Create profile in database
      if (data.user) {
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            id: data.user.id,
            email,
            full_name: userData.full_name,
            phone: userData.phone,
            role: userData.role || 'member',
            status: 'pending',
            bio: userData.bio,
            skills: userData.skills,
            availability: userData.availability,
            membership_category: userData.membership_category,
          })

        if (profileError) throw profileError
      }

      return data
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
  }

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!profile) throw new Error('No profile found')

    const { error } = await supabase
      .from('user_profiles')
      .update(data)
      .eq('id', profile.id)

    if (error) throw new Error(error.message)

    // Refresh profile
    await refreshProfile()
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id)
    }
  }

  const value = {
    user,
    profile,
    loading,
    supabase,
    login,
    signup,
    logout,
    updateProfile,
    refreshProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useSmileAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useSmileAuth must be used within SmileAuthProvider')
  }
  return context
}
