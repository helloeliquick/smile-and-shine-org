'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function SmileLoginPage() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const router = useRouter()

  // Create Supabase client once to avoid multiple instances
  const supabase = useMemo(() => {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password
      })

      if (error) throw error

      toast.success('Login successful!')

      // Check user role and redirect accordingly
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      if (profile?.role === 'super_admin') {
        router.push('/smile-dashboard/super-admin')
      } else if (profile?.role === 'staff') {
        router.push('/smile-dashboard/staff')
      } else if (profile?.role === 'member') {
        router.push('/smile-dashboard/member')
      } else {
        router.push('/smile-dashboard')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      toast.error(error.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-smile-lavender flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Smile & Shine Foundation</CardTitle>
          <CardDescription>
            Login to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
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
                placeholder="•••••••••"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-smile-purple hover:bg-smile-green text-white"
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
            <div className="text-center text-sm space-y-2">
              <a href="/forgot-password" className="text-smile-purple hover:underline">
                Forgot password?
              </a>
              <br />
              <a href="/setup" className="text-smile-purple hover:underline">
                First time? Create super admin account
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
