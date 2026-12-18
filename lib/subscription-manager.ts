/**
 * Subscription Manager - Handles subscription lifecycle and access control
 * 
 * Phase System:
 * - Phase 1: Onboarding (7 days) - Full access for everyone
 * - Phase 2: Trial Expired → Grace Period (7 days) - Full access with warnings
 * - Phase 3: Grace Period Expired → Admin-Only Block (14 days) - Branch admin blocked, others read-only
 * - Phase 4: Final Expiry - All users blocked
 */

export interface SubscriptionStatus {
  phase: 'onboarding' | 'grace_period' | 'admin_blocked' | 'expired'
  canAccess: boolean
  accessLevel: 'full' | 'read_only' | 'blocked'
  daysRemaining: number
  message: string
  warningLevel: 'none' | 'info' | 'warning' | 'critical'
}

export interface SchoolSubscription {
  subscription_status: string
  subscription_plan: string
  trial_start_date: string | null
  trial_end_date: string | null
  subscription_start_date: string | null
  subscription_end_date: string | null
  grace_period_end_date: string | null
  final_expiry_date: string | null
  onboarding_status: string
}

/**
 * Calculate current subscription status based on dates
 */
export function calculateSubscriptionStatus(
  subscription: SchoolSubscription,
  userRole: string
): SubscriptionStatus {
  const now = new Date()
  
  // If school is inactive, no access
  if (subscription.subscription_status === 'inactive') {
    return {
      phase: 'expired',
      canAccess: false,
      accessLevel: 'blocked',
      daysRemaining: 0,
      message: 'This school has been deactivated. Please contact support.',
      warningLevel: 'critical'
    }
  }

  // Phase 1: Onboarding (Trial)
  if (subscription.subscription_status === 'trial' && subscription.trial_end_date) {
    const trialEnd = new Date(subscription.trial_end_date)
    const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysRemaining > 0) {
      // Still in trial
      let warningLevel: 'none' | 'info' | 'warning' | 'critical' = 'none'
      let message = `Your trial period ends in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}.`
      
      if (daysRemaining <= 2) {
        warningLevel = 'critical'
        message = `Trial ends in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}! Subscribe now to avoid interruption.`
      } else if (daysRemaining <= 5) {
        warningLevel = 'warning'
        message = `Trial ends in ${daysRemaining} days. Subscribe now to ensure uninterrupted access.`
      } else {
        warningLevel = 'info'
      }
      
      return {
        phase: 'onboarding',
        canAccess: true,
        accessLevel: 'full',
        daysRemaining,
        message,
        warningLevel
      }
    }
  }

  // Phase 2: Grace Period (Trial expired but grace period active)
  if (subscription.subscription_status === 'trial' && subscription.grace_period_end_date) {
    const graceEnd = new Date(subscription.grace_period_end_date)
    const daysRemaining = Math.ceil((graceEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysRemaining > 0) {
      return {
        phase: 'grace_period',
        canAccess: true,
        accessLevel: 'full',
        daysRemaining,
        message: `Your trial has ended. Grace period ends in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}. Please subscribe now.`,
        warningLevel: 'critical'
      }
    }
  }

  // Phase 3: Admin-Only Block (Grace period expired, before final expiry)
  if (subscription.final_expiry_date) {
    const finalExpiry = new Date(subscription.final_expiry_date)
    const daysRemaining = Math.ceil((finalExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysRemaining > 0) {
      // Branch admin blocked, others read-only
      if (userRole === 'branch_admin') {
        return {
          phase: 'admin_blocked',
          canAccess: false,
          accessLevel: 'blocked',
          daysRemaining,
          message: `Your school's subscription has expired. Please subscribe to regain admin access. Teachers and students have read-only access for ${daysRemaining} more day${daysRemaining > 1 ? 's' : ''}.`,
          warningLevel: 'critical'
        }
      } else {
        return {
          phase: 'admin_blocked',
          canAccess: true,
          accessLevel: 'read_only',
          daysRemaining,
          message: 'Your school subscription has expired. You have read-only access. Please contact your administrator.',
          warningLevel: 'warning'
        }
      }
    }
  }

  // Phase 4: Final Expiry (All blocked)
  return {
    phase: 'expired',
    canAccess: false,
    accessLevel: 'blocked',
    daysRemaining: 0,
    message: 'Your school subscription has expired. All access has been suspended. Please contact your administrator.',
    warningLevel: 'critical'
  }
}

/**
 * Initialize trial period for a new school
 */
export function initializeTrialPeriod() {
  const trialStartDate = new Date()
  const trialEndDate = new Date(trialStartDate)
  trialEndDate.setDate(trialEndDate.getDate() + 7) // 7 days trial
  
  const gracePeriodEndDate = new Date(trialEndDate)
  gracePeriodEndDate.setDate(gracePeriodEndDate.getDate() + 7) // 7 days grace period
  
  const finalExpiryDate = new Date(gracePeriodEndDate)
  finalExpiryDate.setDate(finalExpiryDate.getDate() + 14) // 14 days admin-only block
  
  return {
    trial_start_date: trialStartDate.toISOString(),
    trial_end_date: trialEndDate.toISOString(),
    grace_period_end_date: gracePeriodEndDate.toISOString(),
    final_expiry_date: finalExpiryDate.toISOString(),
    subscription_status: 'trial',
    onboarding_status: 'in_progress'
  }
}

/**
 * Move school to active subscription
 */
export function activateSubscription(subscriptionPlan: string = 'basic') {
  const startDate = new Date()
  const endDate = new Date(startDate)
  endDate.setMonth(endDate.getMonth() + 1) // 1 month subscription
  
  return {
    subscription_status: 'active',
    subscription_plan: subscriptionPlan,
    subscription_start_date: startDate.toISOString(),
    subscription_end_date: endDate.toISOString(),
    onboarding_status: 'completed'
  }
}

/**
 * Check if user can perform action based on subscription
 */
export function canPerformAction(
  status: SubscriptionStatus,
  action: 'read' | 'write' | 'admin'
): boolean {
  if (!status.canAccess) return false
  
  switch (status.accessLevel) {
    case 'full':
      return true
    case 'read_only':
      return action === 'read'
    case 'blocked':
      return false
    default:
      return false
  }
}
