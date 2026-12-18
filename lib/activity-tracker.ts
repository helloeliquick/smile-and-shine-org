import { createClient } from '@supabase/supabase-js'

export interface ActivityData {
  user_id: string
  user_email: string
  user_role: string
  activity_type: 'login' | 'logout' | 'user_created' | 'user_updated' | 'school_created' | 'school_updated' | 'student_created' | 'student_updated' | 'teacher_created' | 'teacher_updated' | 'dashboard_accessed' | 'statistics_viewed' | 'system_event'
  activity_description: string
  school_id?: string
  metadata?: Record<string, any>
}

/**
 * Log platform activity to the platform_activities table
 * This function should be called from all API endpoints to track user actions
 */
export async function logActivity(activity: ActivityData) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    const { error } = await supabase.from('platform_activities').insert({
      user_id: activity.user_id,
      user_email: activity.user_email,
      user_role: activity.user_role,
      activity_type: activity.activity_type,
      activity_description: activity.activity_description,
      school_id: activity.school_id || null,
      metadata: activity.metadata || {},
      created_at: new Date().toISOString()
    })

    if (error) {
      console.error('Failed to log activity:', error)
    }
  } catch (error) {
    console.error('Error logging activity:', error)
  }
}
