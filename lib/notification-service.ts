/**
 * Eliquery Notification Service
 * Comprehensive notification management system
 */

import { createClient } from '@supabase/supabase-js'

// ========================================
// NOTIFICATION TYPES
// ========================================

export enum NotificationType {
  SUBSCRIPTION_EXPIRY = 'subscription_expiry',
  SUBSCRIPTION_EXPIRED = 'subscription_expired',
  PAYMENT_SUCCESS = 'payment_success',
  PAYMENT_FAILED = 'payment_failed',
  NEW_ASSIGNMENT = 'new_assignment',
  GRADE_POSTED = 'grade_posted',
  ANNOUNCEMENT = 'announcement',
  SYSTEM_ALERT = 'system_alert',
  WELCOME = 'welcome',
  LOGIN_ALERT = 'login_alert',
  PASSWORD_CHANGE = 'password_change',
  ACCOUNT_LOCKED = 'account_locked',
  SECURITY_ALERT = 'security_alert'
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum NotificationStatus {
  UNREAD = 'unread',
  READ = 'read',
  ARCHIVED = 'archived'
}

export enum DeliveryMethod {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push'
}

// ========================================
// NOTIFICATION INTERFACES
// ========================================

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  data?: Record<string, any>
  priority: NotificationPriority
  status: NotificationStatus
  delivery_method: DeliveryMethod[]
  delivery_status: Record<string, string>
  expires_at?: string
  created_at: string
  read_at?: string
  metadata?: Record<string, any>
}

export interface NotificationTemplate {
  type: NotificationType
  title_template: string
  message_template: string
  delivery_methods: DeliveryMethod[]
  priority: NotificationPriority
  enabled: boolean
}

export interface NotificationPreferences {
  user_id: string
  email_enabled: boolean
  sms_enabled: boolean
  push_enabled: boolean
  in_app_enabled: boolean
  notification_types: Record<string, boolean>
  quiet_hours_start?: string
  quiet_hours_end?: string
  timezone: string
}

// ========================================
// NOTIFICATION SERVICE
// ========================================

export class NotificationService {
  private getSupabase() {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  /**
   * Create a notification
   */
  async createNotification(params: {
    userId: string
    type: NotificationType
    title: string
    message: string
    data?: Record<string, any>
    priority?: NotificationPriority
    deliveryMethods?: DeliveryMethod[]
    expiresAt?: Date
  }): Promise<string> {
    const supabase = this.getSupabase()
    const { data, error } = await supabase.rpc('create_notification', {
      p_user_id: params.userId,
      p_type: params.type,
      p_title: params.title,
      p_message: params.message,
      p_data: params.data || {},
      p_priority: params.priority || NotificationPriority.NORMAL,
      p_delivery_methods: params.deliveryMethods || [DeliveryMethod.IN_APP],
      p_expires_at: params.expiresAt?.toISOString() || null
    })

    if (error) {
      console.error('Failed to create notification:', error)
      throw error
    }

    return data as string
  }

  /**
   * Create and queue notification for delivery
   */
  async createAndQueueNotification(params: {
    userId: string
    type: NotificationType
    title: string
    message: string
    data?: Record<string, any>
    priority?: NotificationPriority
    deliveryMethods?: DeliveryMethod[]
  }): Promise<string> {
    const { data, error } = await this.getSupabase().rpc('create_and_queue_notification', {
      p_user_id: params.userId,
      p_type: params.type,
      p_title: params.title,
      p_message: params.message,
      p_data: params.data || {},
      p_priority: params.priority || NotificationPriority.NORMAL,
      p_delivery_methods: params.deliveryMethods || [DeliveryMethod.IN_APP]
    })

    if (error) {
      console.error('Failed to create and queue notification:', error)
      throw error
    }

    return data as string
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(
    userId: string,
    options: {
      limit?: number
      offset?: number
      status?: NotificationStatus
    } = {}
  ): Promise<Notification[]> {
    const { limit = 20, offset = 0, status } = options

    let query = this.getSupabase()
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
      .offset(offset)

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      console.error('Failed to get user notifications:', error)
      throw error
    }

    return data as Notification[]
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId: string): Promise<number> {
    const { data, error } = await this.getSupabase().rpc('get_unread_notification_count', {
      p_user_id: userId
    })

    if (error) {
      console.error('Failed to get unread count:', error)
      return 0
    }

    return data as number
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<boolean> {
    const { data, error } = await this.getSupabase().rpc('mark_notification_read', {
      p_notification_id: notificationId,
      p_user_id: userId
    })

    if (error) {
      console.error('Failed to mark notification as read:', error)
      return false
    }

    return data as boolean
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    const { error } = await this.getSupabase()
      .from('notifications')
      .update({
        status: NotificationStatus.READ,
        read_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('status', NotificationStatus.UNREAD)

    if (error) {
      console.error('Failed to mark all notifications as read:', error)
      throw error
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string, userId: string): Promise<void> {
    const { error } = await this.getSupabase()
      .from('notifications')
      .delete()
      .eq('id', notificationId)
      .eq('user_id', userId)

    if (error) {
      console.error('Failed to delete notification:', error)
      throw error
    }
  }

  /**
   * Get notification template
   */
  async getTemplate(type: NotificationType): Promise<NotificationTemplate | null> {
    const { data, error } = await this.getSupabase()
      .from('notification_templates')
      .select('*')
      .eq('type', type)
      .eq('enabled', true)
      .single()

    if (error) {
      console.error('Failed to get notification template:', error)
      return null
    }

    return data as NotificationTemplate
  }

  /**
   * Send notification using template
   */
  async sendFromTemplate(
    userId: string,
    type: NotificationType,
    data: Record<string, any>
  ): Promise<string> {
    const template = await this.getTemplate(type)
    
    if (!template) {
      throw new Error(`Template not found for type: ${type}`)
    }

    // Replace placeholders in templates
    const title = this.replacePlaceholders(template.title_template, data)
    const message = this.replacePlaceholders(template.message_template, data)

    return await this.createAndQueueNotification({
      userId,
      type,
      title,
      message,
      data,
      priority: template.priority,
      deliveryMethods: template.delivery_methods
    })
  }

  /**
   * Replace placeholders in template
   */
  private replacePlaceholders(template: string, data: Record<string, any>): string {
    let result = template
    for (const [key, value] of Object.entries(data)) {
      const placeholder = `{${key}}`
      result = result.replace(new RegExp(placeholder, 'g'), String(value))
    }
    return result
  }

  /**
   * Get user notification preferences
   */
  async getUserPreferences(userId: string): Promise<NotificationPreferences | null> {
    const { data, error } = await this.getSupabase()
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error) {
      // Create default preferences if not found
      if (error.code === 'PGRST116') {
        return this.createDefaultPreferences(userId)
      }
      console.error('Failed to get user preferences:', error)
      return null
    }

    return data as NotificationPreferences
  }

  /**
   * Create default notification preferences
   */
  async createDefaultPreferences(userId: string): Promise<NotificationPreferences> {
    const defaultPreferences = {
      user_id: userId,
      email_enabled: true,
      sms_enabled: false,
      push_enabled: true,
      in_app_enabled: true,
      notification_types: {
        [NotificationType.SUBSCRIPTION_EXPIRY]: true,
        [NotificationType.SUBSCRIPTION_EXPIRED]: true,
        [NotificationType.PAYMENT_SUCCESS]: true,
        [NotificationType.PAYMENT_FAILED]: true,
        [NotificationType.NEW_ASSIGNMENT]: true,
        [NotificationType.GRADE_POSTED]: true,
        [NotificationType.ANNOUNCEMENT]: true,
        [NotificationType.SYSTEM_ALERT]: true,
        [NotificationType.SECURITY_ALERT]: true
      },
      timezone: 'UTC'
    }

    const { data, error } = await this.getSupabase()
      .from('notification_preferences')
      .insert(defaultPreferences)
      .select('*')
      .single()

    if (error) {
      console.error('Failed to create default preferences:', error)
      throw error
    }

    return data as NotificationPreferences
  }

  /**
   * Update user notification preferences
   */
  async updatePreferences(
    userId: string,
    preferences: Partial<NotificationPreferences>
  ): Promise<void> {
    const { error } = await this.getSupabase()
      .from('notification_preferences')
      .update({
        ...preferences,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId)

    if (error) {
      console.error('Failed to update preferences:', error)
      throw error
    }
  }

  /**
   * Check if quiet hours are active
   */
  async isQuietHours(userId: string): Promise<boolean> {
    const preferences = await this.getUserPreferences(userId)
    
    if (!preferences || !preferences.quiet_hours_start || !preferences.quiet_hours_end) {
      return false
    }

    const now = new Date()
    const currentTime = now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      timeZone: preferences.timezone
    })

    return currentTime >= preferences.quiet_hours_start && currentTime <= preferences.quiet_hours_end
  }

  /**
   * Cleanup old notifications
   */
  async cleanupOldNotifications(daysToKeep: number = 30): Promise<number> {
    const { data, error } = await this.getSupabase().rpc('cleanup_old_notifications', {
      p_days_to_keep: daysToKeep
    })

    if (error) {
      console.error('Failed to cleanup old notifications:', error)
      return 0
    }

    return data as number
  }
}

// ========================================
// ROLE-BASED NOTIFICATION ROUTING
// ========================================

export class NotificationRouter {
  private notificationService: NotificationService

  constructor() {
    this.notificationService = new NotificationService()
  }

  /**
   * Send notification to specific role
   */
  async sendToRole(
    role: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>,
    schoolId?: string
  ): Promise<string[]> {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    let query = supabase
      .from('profiles')
      .select('id')
      .eq('role', role)
      .eq('is_active', true)

    if (schoolId) {
      query = query.eq('school_id', schoolId)
    }

    const { data: users, error } = await query

    if (error) {
      console.error('Failed to get users for role:', error)
      throw error
    }

    const notificationIds: string[] = []

    for (const user of users || []) {
      try {
        const notificationId = await this.notificationService.createNotification({
          userId: user.id,
          type,
          title,
          message,
          data,
          priority: NotificationPriority.NORMAL
        })
        notificationIds.push(notificationId)
      } catch (error) {
        console.error(`Failed to send notification to user ${user.id}:`, error)
      }
    }

    return notificationIds
  }

  /**
   * Send notification to school
   */
  async sendToSchool(
    schoolId: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<string[]> {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: users, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('school_id', schoolId)
      .eq('is_active', true)

    if (error) {
      console.error('Failed to get school users:', error)
      throw error
    }

    const notificationIds: string[] = []

    for (const user of users || []) {
      try {
        const notificationId = await this.notificationService.createNotification({
          userId: user.id,
          type,
          title,
          message,
          data,
          priority: NotificationPriority.NORMAL
        })
        notificationIds.push(notificationId)
      } catch (error) {
        console.error(`Failed to send notification to user ${user.id}:`, error)
      }
    }

    return notificationIds
  }

  /**
   * Send system-wide announcement
   */
  async sendAnnouncement(
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<string[]> {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: users, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('is_active', true)

    if (error) {
      console.error('Failed to get all users:', error)
      throw error
    }

    const notificationIds: string[] = []

    for (const user of users || []) {
      try {
        const notificationId = await this.notificationService.createNotification({
          userId: user.id,
          type: NotificationType.ANNOUNCEMENT,
          title,
          message,
          data,
          priority: NotificationPriority.HIGH
        })
        notificationIds.push(notificationId)
      } catch (error) {
        console.error(`Failed to send announcement to user ${user.id}:`, error)
      }
    }

    return notificationIds
  }
}

// ========================================
// EXPORT SINGLETON INSTANCES
// ========================================

export const notificationService = new NotificationService()
export const notificationRouter = new NotificationRouter()