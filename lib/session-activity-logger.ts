/**
 * Eliquery Session Activity Logger
 * Real-time session tracking and activity logging
 */

import { createClient } from '@supabase/supabase-js'

export class SessionActivityLogger {
  private supabase: ReturnType<typeof createClient>

  constructor() {
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  /**
   * Log user login
   */
  async logLogin(userId: string, ipAddress: string, userAgent: string, riskLevel: string = 'low'): Promise<void> {
    try {
      // Create session record
      const { error: sessionError } = await this.supabase
        .from('user_sessions')
        .insert({
          user_id: userId,
          ip_address: ipAddress,
          user_agent: userAgent,
          device_info: this.getDeviceInfo(userAgent),
          is_active: true,
          created_at: new Date().toISOString(),
          last_activity: new Date().toISOString()
        })

      if (sessionError) {
        console.error('Failed to log session:', sessionError)
      }

      // Update user profile with last login info
      const { error: profileError } = await this.supabase
        .from('profiles')
        .update({
          last_login_at: new Date().toISOString(),
          last_login_ip: ipAddress,
          last_login_user_agent: userAgent
        })
        .eq('id', userId)

      if (profileError) {
        console.error('Failed to update profile last login:', profileError)
      }

      // Log to security events
      await this.supabase
        .from('security_events')
        .insert({
          event_type: 'login_success',
          identifier: userId,
          details: {
            ip_address: ipAddress,
            user_agent: userAgent,
            risk_level: riskLevel
          },
          severity: 'low',
          created_at: new Date().toISOString()
        })
    } catch (error) {
      console.error('Failed to log login:', error)
    }
  }

  /**
   * Log user logout
   */
  async logLogout(userId: string, ipAddress: string, userAgent: string): Promise<void> {
    try {
      // Deactivate all sessions for this user
      const { error: sessionError } = await this.supabase
        .from('user_sessions')
        .update({
          is_active: false,
          last_activity: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('is_active', true)

      if (sessionError) {
        console.error('Failed to logout sessions:', sessionError)
      }

      // Log to security events
      await this.supabase
        .from('security_events')
        .insert({
          event_type: 'session_terminated',
          identifier: userId,
          details: {
            ip_address: ipAddress,
            user_agent: userAgent,
            reason: 'user_logout'
          },
          severity: 'low',
          created_at: new Date().toISOString()
        })
    } catch (error) {
      console.error('Failed to log logout:', error)
    }
  }

  /**
   * Update session activity
   */
  async updateSessionActivity(sessionId: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('user_sessions')
        .update({
          last_activity: new Date().toISOString()
        })
        .eq('id', sessionId)

      if (error) {
        console.error('Failed to update session activity:', error)
      }
    } catch (error) {
      console.error('Failed to update session activity:', error)
    }
  }

  /**
   * Get active sessions count
   */
  async getActiveSessionsCount(minutesAgo: number = 30): Promise<number> {
    try {
      const since = new Date(Date.now() - minutesAgo * 60 * 1000).toISOString()
      
      const { count, error } = await this.supabase
        .from('user_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .gt('last_activity', since)

      if (error) {
        console.error('Failed to get active sessions count:', error)
        return 0
      }

      return count || 0
    } catch (error) {
      console.error('Failed to get active sessions count:', error)
      return 0
    }
  }

  /**
   * Get daily active users count
   */
  async getDailyActiveUsers(): Promise<number> {
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      
      const { count, error } = await this.supabase
        .from('user_sessions')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', oneDayAgo)

      if (error) {
        console.error('Failed to get daily active users:', error)
        return 0
      }

      return count || 0
    } catch (error) {
      console.error('Failed to get daily active users:', error)
      return 0
    }
  }

  /**
   * Get active users by role
   */
  async getActiveUsersByRole(): Promise<Record<string, number>> {
    try {
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString()
      
      const { data: activeSessions, error } = await this.supabase
        .from('user_sessions')
        .select('user_id')
        .eq('is_active', true)
        .gt('last_activity', thirtyMinutesAgo)

      if (error) {
        console.error('Failed to get active sessions:', error)
        return {}
      }

      // Get user roles
      const userIds = activeSessions?.map(s => s.user_id) || []
      
      if (userIds.length === 0) {
        return { student: 0, teacher: 0, parent: 0, branch_admin: 0, superadmin: 0 }
      }

      const { data: profiles } = await this.supabase
        .from('profiles')
        .select('role')
        .in('id', userIds)

      const roleCounts: Record<string, number> = {
        student: 0,
        teacher: 0,
        parent: 0,
        branch_admin: 0,
        superadmin: 0
      }

      profiles?.forEach(profile => {
        const role = profile.role
        if (role in roleCounts) {
          roleCounts[role]++
        }
      })

      return roleCounts
    } catch (error) {
      console.error('Failed to get active users by role:', error)
      return { student: 0, teacher: 0, parent: 0, branch_admin: 0, superadmin: 0 }
    }
  }

  /**
   * Cleanup expired sessions
   */
  async cleanupExpiredSessions(): Promise<number> {
    try {
      const { error } = await this.supabase
        .from('user_sessions')
        .update({
          is_active: false
        })
        .eq('is_active', true)
        .lt('last_activity', new Date(Date.now() - 30 * 60 * 1000).toISOString()) // Expire after 30 min inactivity

      if (error) {
        console.error('Failed to cleanup expired sessions:', error)
        return 0
      }

      return 1
    } catch (error) {
      console.error('Failed to cleanup expired sessions:', error)
      return 0
    }
  }

  /**
   * Get device info from user agent
   */
  private getDeviceInfo(userAgent: string): string {
    // Simple device detection
    if (userAgent.includes('Mobile')) {
      return 'mobile'
    } else if (userAgent.includes('Tablet')) {
      return 'tablet'
    } else if (userAgent.includes('Windows')) {
      return 'desktop'
    } else if (userAgent.includes('Mac')) {
      return 'desktop'
    } else {
      return 'unknown'
    }
  }
}

// Export singleton instance
export const sessionActivityLogger = new SessionActivityLogger()