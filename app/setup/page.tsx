'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function SetupPage() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  })
  const router = useRouter()

  // Create Supabase client once to avoid multiple instances
  const supabase = useMemo(() => {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }, [])

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // First try to sign in (user might already exist)
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (signInError) {
        // If sign in fails, try to sign up
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName
            }
          }
        })

        if (signUpError) throw signUpError

        if (authData.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ role: 'super_admin' })
            .eq('id', authData.user.id)

          if (profileError) {
            console.error('Error updating profile role:', profileError)
          }
        }

        toast.success('Super admin account created! Please login.')
        router.push('/smile-login')
      } else {
        // User already exists, just update role
        if (signInData.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ role: 'super_admin' })
            .eq('id', signInData.user.id)

          if (profileError) {
            console.error('Error updating profile role:', profileError)
          }
        }

        toast.success('Super admin role assigned! You can now login.')
        router.push('/smile-login')
      }
    } catch (error: any) {
      console.error('Setup error:', error)
      toast.error(error.message || 'Failed to setup super admin. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-smile-lavender flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Setup Super Admin</CardTitle>
          <CardDescription>
            Create the first super admin account for Smile & Shine Foundation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSetup} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                placeholder="admin@smileandshinefoundation.org"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                placeholder="Min 6 characters"
                minLength={6}
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-smile-purple hover:bg-smile-green text-white"
            >
              {loading ? 'Creating...' : 'Create Super Admin Account'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
