'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '@/lib/simple-auth'

interface UserProfile {
  id: string
  email: string
  role: 'superadmin' | 'branch_admin' | 'teacher' | 'student' | 'parent'
  first_name: string | null
  last_name: string | null
  phone: string | null
  avatar_url: string | null
  is_active: boolean
  school_id: string | null
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ error?: { message: string } | undefined; success?: boolean | undefined }>
  signup: (email: string, password: string, userData: any) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: Partial<UserProfile>) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch user profile from database
  const fetchProfile = async (userId: string) => {
    try {
      // First try to get profile from database
      const { data: userProfile, error } = await supabase
        .from('profiles')
        .select('id, email, role, first_name, last_name, phone, avatar_url, is_active, school_id')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        // If not found in database, create profile from Auth data
        const { data: authUser } = await supabase.auth.getUser()
        
        if (authUser) {
          setProfile({
            id: authUser.id,
            email: authUser.email || '',
            role: 'super_admin', // Default role for users without profile
            first_name: authUser.user_metadata?.first_name || 'Super',
            last_name: authUser.user_metadata?.last_name || 'Admin',
            phone: authUser.user_metadata?.phone || '',
            avatar_url: authUser.user_metadata?.avatar_url || '',
            is_active: true,
            school_id: null
          })
          return
        }
      }

      // If profile found in database, use it
      if (userProfile) {
        setProfile({
          id: userProfile.id,
          email: userProfile.email,
          role: userProfile.role,
          first_name: userProfile.first_name,
          last_name: userProfile.last_name,
          phone: userProfile.phone,
          avatar_url: userProfile.avatar_url,
          is_active: userProfile.is_active,
          school_id: userProfile.school_id
        })
        return
      }

      // If nothing found, set profile to null but don't throw error
      setProfile(null)
      
    } catch (error) {
      // Don't throw error, just set profile to null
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
          .from('profiles')
          .insert({
            id: data.user.id,
            email,
            role: userData.role || 'student',
            first_name: userData.first_name,
            last_name: userData.last_name,
            phone: userData.phone,
            school_id: userData.school_id,
            is_active: true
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
      .from('profiles')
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

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
