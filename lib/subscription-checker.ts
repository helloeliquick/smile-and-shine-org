import { createClient } from '@/lib/supabase-server'

export interface SubscriptionStatus {
  status: 'active' | 'grace_period' | 'suspended' | 'expired' | 'onboarding'
  daysUntilExpiry: number
  daysInGracePeriod: number
  subscriptionEndDate: string | null
  gracePeriodDays: number
  canAccess: boolean
  message: string
}

export async function checkSubscriptionStatus(schoolId: string): Promise<SubscriptionStatus> {
  const supabase = await createClient()
  console.log('Checking subscription status for schoolId:', schoolId)

  // Get school subscription info
  const { data: school, error: schoolError } = await supabase
    .from('schools')
    .select('subscription_status, subscription_end_date, grace_period_days, last_subscription_check, created_at, onboarding_grace_period_days, is_activated')
    .eq('id', schoolId)
    .single()

  console.log('School data:', school)
  console.log('School error:', schoolError)

  if (schoolError || !school) {
    console.log('School not found or error, returning expired status')
    return {
      status: 'expired',
      daysUntilExpiry: 0,
      daysInGracePeriod: 0,
      subscriptionEndDate: null,
      gracePeriodDays: 7,
      canAccess: false,
      message: 'School not found or subscription error'
    }
  }

  // Check if school is manually deactivated by super admin
  if (school.is_activated === false) {
    console.log('School is manually deactivated by super admin')
    return {
      status: 'suspended',
      daysUntilExpiry: 0,
      daysInGracePeriod: 0,
      subscriptionEndDate: null,
      gracePeriodDays: 7,
      canAccess: false,
      message: 'School has been deactivated by the super admin. Please contact support to reactivate.'
    }
  }

  const now = new Date()
  const subscriptionEndDate = school.subscription_end_date ? new Date(school.subscription_end_date) : null
  const gracePeriodDays = school.grace_period_days || 7
  const onboardingGraceDays = school.onboarding_grace_period_days || 7
  const schoolCreatedAt = school.created_at ? new Date(school.created_at) : null

  console.log('Current date:', now)
  console.log('Subscription end date:', subscriptionEndDate)
  console.log('School created at:', schoolCreatedAt)
  console.log('Current subscription status:', school.subscription_status)

  // Check if school is in onboarding period (no subscription yet)
  if (!subscriptionEndDate && schoolCreatedAt) {
    const daysSinceCreation = Math.floor((now.getTime() - schoolCreatedAt.getTime()) / (1000 * 60 * 60 * 24))
    console.log('Days since creation:', daysSinceCreation)
    console.log('Onboarding grace days:', onboardingGraceDays)
    
    if (daysSinceCreation <= onboardingGraceDays) {
      console.log('School is in onboarding period')
      // School is in onboarding grace period - always return onboarding status
      return {
        status: 'onboarding',
        daysUntilExpiry: onboardingGraceDays - daysSinceCreation,
        daysInGracePeriod: daysSinceCreation,
        subscriptionEndDate: null,
        gracePeriodDays: onboardingGraceDays,
        canAccess: true,
        message: `Welcome! You have ${onboardingGraceDays - daysSinceCreation} days remaining to activate your subscription.`
      }
    } else {
      console.log('Onboarding period exceeded')
    }
  }

  // If no subscription end date and not in onboarding, check subscriptions table
  if (!subscriptionEndDate) {
    console.log('No subscription end date, checking subscriptions table')
    const { data: latestSubscription } = await supabase
      .from('subscriptions')
      .select('end_date, status')
      .eq('school_id', schoolId)
      .order('end_date', { ascending: false })
      .limit(1)
      .single()

    console.log('Latest subscription from table:', latestSubscription)

    if (latestSubscription && latestSubscription.end_date) {
      console.log('Found subscription, updating school with end date')
      // Update school with subscription end date
      await supabase
        .from('schools')
        .update({ 
          subscription_end_date: latestSubscription.end_date,
          last_subscription_check: now.toISOString()
        })
        .eq('id', schoolId)

      return checkSubscriptionStatus(schoolId) // Recursively check with updated data
    }

    console.log('No subscription found and onboarding period over, returning expired')
    // No subscription found and onboarding period over
    return {
      status: 'expired',
      daysUntilExpiry: 0,
      daysInGracePeriod: 0,
      subscriptionEndDate: null,
      gracePeriodDays,
      canAccess: false,
      message: 'No active subscription found. Please subscribe to continue using the service.'
    }
  }

  // Calculate days until expiry
  const daysUntilExpiry = Math.floor((subscriptionEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  console.log('Days until expiry:', daysUntilExpiry)

  // Return status based on current database status and dates
  if (daysUntilExpiry > 0) {
    console.log('Subscription is active')
    return {
      status: 'active',
      daysUntilExpiry,
      daysInGracePeriod: 0,
      subscriptionEndDate: subscriptionEndDate.toISOString(),
      gracePeriodDays,
      canAccess: true,
      message: `Subscription active. Expires in ${daysUntilExpiry} days.`
    }
  }

  // Subscription expired, check grace period
  const daysExpired = Math.abs(daysUntilExpiry)
  const daysInGracePeriod = daysExpired
  console.log('Days expired:', daysExpired)
  console.log('Grace period days:', gracePeriodDays)

  if (daysInGracePeriod <= gracePeriodDays) {
    console.log('Subscription in grace period')
    return {
      status: 'grace_period',
      daysUntilExpiry: 0,
      daysInGracePeriod,
      subscriptionEndDate: subscriptionEndDate.toISOString(),
      gracePeriodDays,
      canAccess: true,
      message: `Subscription expired. ${gracePeriodDays - daysInGracePeriod} days remaining in grace period.`
    }
  }

  console.log('Grace period exceeded, expired')
  return {
    status: 'expired',
    daysUntilExpiry: 0,
    daysInGracePeriod: daysInGracePeriod,
    subscriptionEndDate: subscriptionEndDate.toISOString(),
    gracePeriodDays,
    canAccess: false,
    message: `Subscription expired. Grace period exceeded by ${daysInGracePeriod - gracePeriodDays} days. Please renew subscription.`
  }
}

export async function updateSubscriptionFromPayment(schoolId: string, plan: string, amount: number, durationMonths: number = 1) {
  const supabase = await createClient()
  const now = new Date()
  
  // Get current subscription end date
  const { data: school } = await supabase
    .from('schools')
    .select('subscription_end_date')
    .eq('id', schoolId)
    .single()

  // Calculate new end date
  let startDate = now
  if (school?.subscription_end_date && new Date(school.subscription_end_date) > now) {
    startDate = new Date(school.subscription_end_date)
  }
  
  const endDate = new Date(startDate)
  endDate.setMonth(endDate.getMonth() + durationMonths)

  // Update school subscription
  await supabase
    .from('schools')
    .update({
      subscription_status: 'active',
      subscription_end_date: endDate.toISOString(),
      last_subscription_check: now.toISOString()
    })
    .eq('id', schoolId)

  // Create subscription record
  await supabase
    .from('subscriptions')
    .insert({
      school_id: schoolId,
      plan,
      amount,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      status: 'active'
    })

  return { success: true, endDate: endDate.toISOString() }
}
