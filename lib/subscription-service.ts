/**
 * Eliquery Subscription Service Enhanced
 * Grace period, reminders, onboarding, and access control
 */

import { createClient } from '@supabase/supabase-js'
import { notificationService, NotificationType } from './notification-service'

export enum SubscriptionStatus {
  ACTIVE = 'active',
  PENDING = 'pending',
  EXPIRED = 'expired',
  GRACE_PERIOD = 'grace_period',
  CANCELLED = 'cancelled',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum OnboardingStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

export interface Subscription {
  id: string
  school_id: string
  plan_type: string
  status: SubscriptionStatus
  starts_at: string
  expires_at: string
  grace_period_days: number
  grace_period_ends_at?: string
  onboarding_status: OnboardingStatus
  onboarding_completed_at?: string
  auto_renew: boolean
  amount: number
}

export class SubscriptionService {
  private getSupabase() {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  /**
   * Check if school has valid subscription access
   */
  async checkSchoolAccess(schoolId: string): Promise<{
    hasAccess: boolean
    status: string
    expiresAt?: string
    gracePeriodEndsAt?: string
    accessBlocked: boolean
    accessBlockedReason?: string
  }> {
    const { data, error } = await this.getSupabase().rpc('check_school_subscription_access', {
      p_school_id: schoolId
    })

    if (error) {
      console.error('Failed to check school subscription access:', error)
      return {
        hasAccess: false,
        status: 'error',
        accessBlocked: false
      }
    }

    const result = data[0]
    return {
      hasAccess: result.has_access,
      status: result.status,
      expiresAt: result.expires_at,
      gracePeriodEndsAt: result.grace_period_ends_at,
      accessBlocked: result.access_blocked,
      accessBlockedReason: result.access_blocked_reason
    }
  }

  /**
   * Start grace period for subscription
   */
  async startGracePeriod(subscriptionId: string): Promise<boolean> {
    const { data, error } = await this.getSupabase().rpc('start_grace_period', {
      p_subscription_id: subscriptionId
    })

    if (error) {
      console.error('Failed to start grace period:', error)
      return false
    }

    return data as boolean
  }

  /**
   * Block school access
   */
  async blockSchoolAccess(
    schoolId: string,
    reason: string,
    blockedBy: string
  ): Promise<boolean> {
    const { data, error } = await this.getSupabase().rpc('block_school_access', {
      p_school_id: schoolId,
      p_reason: reason,
      p_blocked_by: blockedBy
    })

    if (error) {
      console.error('Failed to block school access:', error)
      return false
    }

    // Send notification to school admin
    const schoolAdmins = await this.getSchoolAdmins(schoolId)
    for (const admin of schoolAdmins) {
      await notificationService.createNotification({
        userId: admin.id,
        type: NotificationType.SYSTEM_ALERT,
        title: 'School Access Blocked',
        message: `Your school access has been blocked. Reason: ${reason}`,
        priority: 'urgent',
        deliveryMethods: ['in_app', 'email']
      })
    }

    return data as boolean
  }

  /**
   * Unblock school access
   */
  async unblockSchoolAccess(
    schoolId: string,
    unblockedBy: string
  ): Promise<boolean> {
    const { data, error } = await this.getSupabase().rpc('unblock_school_access', {
      p_school_id: schoolId,
      p_unblocked_by: unblockedBy
    })

    if (error) {
      console.error('Failed to unblock school access:', error)
      return false
    }

    // Send notification to school admin
    const schoolAdmins = await this.getSchoolAdmins(schoolId)
    for (const admin of schoolAdmins) {
      await notificationService.createNotification({
        userId: admin.id,
        type: NotificationType.SYSTEM_ALERT,
        title: 'School Access Restored',
        message: 'Your school access has been restored.',
        priority: 'high',
        deliveryMethods: ['in_app', 'email']
      })
    }

    return data as boolean
  }

  /**
   * Update subscription status automatically
   */
  async updateSubscriptionStatus(): Promise<number> {
    const { data, error } = await this.getSupabase().rpc('update_subscription_status')

    if (error) {
      console.error('Failed to update subscription status:', error)
      return 0
    }

    return data as number
  }

  /**
   * Create subscription reminder
   */
  async createReminder(
    subscriptionId: string,
    reminderType: string,
    scheduledAt: Date,
    deliveryMethods: string[] = ['email']
  ): Promise<string> {
    const { data, error } = await this.getSupabase().rpc('create_subscription_reminder', {
      p_subscription_id: subscriptionId,
      p_reminder_type: reminderType,
      p_scheduled_at: scheduledAt.toISOString(),
      p_delivery_methods: deliveryMethods
    })

    if (error) {
      console.error('Failed to create subscription reminder:', error)
      throw error
    }

    return data as string
  }

  /**
   * Process subscription reminders
   */
  async processReminders(): Promise<number> {
    const { data, error } = await this.getSupabase().rpc('check_subscription_reminders')

    if (error) {
      console.error('Failed to check subscription reminders:', error)
      return 0
    }

    let processedCount = 0

    for (const reminder of data || []) {
      try {
        // Get subscription details
        const { data: subscription } = await this.getSupabase()
          .from('subscriptions')
          .select('*, schools(*)')
          .eq('id', reminder.subscription_id)
          .single()

        if (!subscription) continue

        // Send reminder notification
        const schoolAdmins = await this.getSchoolAdmins(subscription.school_id)
        
        for (const admin of schoolAdmins) {
          let title = ''
          let message = ''

          switch (reminder.reminder_type) {
            case 'expiry_warning':
              title = 'Subscription Expiring Soon'
              message = `Your subscription will expire on ${new Date(subscription.expires_at)}. Please renew to continue access.`
              break
            case 'grace_period_ending':
              title = 'Grace Period Ending Soon'
              message = `Your grace period ends on ${new Date(subscription.grace_period_ends_at || '')}. Renew now to avoid service interruption.`
              break
            case 'payment_failed':
              title = 'Payment Failed'
              message = 'Your payment could not be processed. Please update your payment method.'
              break
            case 'renewal_reminder':
              title = 'Subscription Renewal Reminder'
              message = 'Your subscription is due for renewal. Please renew to continue uninterrupted service.'
              break
          }

          await notificationService.createNotification({
            userId: admin.id,
            type: NotificationType.SUBSCRIPTION_EXPIRY,
            title,
            message,
            priority: 'high',
            deliveryMethods: reminder.delivery_methods || ['email']
          })
        }

        // Mark reminder as sent
        await this.getSupabase()
          .from('subscription_reminders')
          .update({ status: 'sent', sent_at: new Date().toISOString() })
          .eq('id', reminder.subscription_id)

        processedCount++
      } catch (error) {
        console.error('Failed to process reminder:', error)
      }
    }

    return processedCount
  }

  /**
   * Update onboarding status
   */
  async updateOnboardingStatus(
    subscriptionId: string,
    status: OnboardingStatus
  ): Promise<void> {
    const updateData: any = {
      onboarding_status: status
    }

    if (status === OnboardingStatus.COMPLETED) {
      updateData.onboarding_completed_at = new Date().toISOString()
    }

    const { error } = await this.getSupabase()
      .from('subscriptions')
      .update(updateData)
      .eq('id', subscriptionId)

    if (error) {
      console.error('Failed to update onboarding status:', error)
      throw error
    }
  }

  /**
   * Get school admins
   */
  private async getSchoolAdmins(schoolId: string): Promise<any[]> {
    const { data, error } = await this.getSupabase()
      .from('profiles')
      .select('*')
      .eq('school_id', schoolId)
      .eq('role', 'branch_admin')
      .eq('is_active', true)

    if (error) {
      console.error('Failed to get school admins:', error)
      return []
    }

    return data || []
  }

  /**
   * Get subscription overview
   */
  async getSubscriptionOverview(): Promise<{
    activeSubscriptions: number
    pendingSubscriptions: number
    expiredSubscriptions: number
    gracePeriodSubscriptions: number
    blockedSchools: number
    pendingReminders: number
  }> {
    const { data, error } = await this.getSupabase()
      .from('subscription_overview')
      .select('*')
      .single()

    if (error) {
      console.error('Failed to get subscription overview:', error)
      return {
        activeSubscriptions: 0,
        pendingSubscriptions: 0,
        expiredSubscriptions: 0,
        gracePeriodSubscriptions: 0,
        blockedSchools: 0,
        pendingReminders: 0
      }
    }

    return data as any
  }
}

// Export singleton instance
export const subscriptionService = new SubscriptionService()