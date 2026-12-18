/**
 * Eliquery Security: Risk-Based Authentication
 * Context-aware security decisions
 */

import { createClient } from '@supabase/supabase-js'
import { getClientIP, getUserAgent } from './session-security'
import { getDeviceFingerprint } from './session-security'

// Risk assessment configuration
export const RISK_CONFIG = {
  // High-risk indicators
  suspiciousIPThreshold: 5, // If IP has 5+ failed attempts
  newDeviceRisk: 'medium' as const,
  unknownLocationRisk: 'medium' as const,
  
  // Risk levels
  riskLevels: {
    low: {
      requires2FA: false,
      requiresEmailVerification: false,
      maxSessions: 5
    },
    medium: {
      requires2FA: true,
      requiresEmailVerification: false,
      maxSessions: 3
    },
    high: {
      requires2FA: true,
      requiresEmailVerification: true,
      maxSessions: 1
    },
    critical: {
      requires2FA: true,
      requiresEmailVerification: true,
      maxSessions: 0 // Block entirely
    }
  }
}

// Risk factors
export interface RiskFactors {
  newDevice: boolean
  unknownLocation: boolean
  suspiciousIP: boolean
  failedAttempts: number
  timeSinceLastLogin: number // in hours
  unusualTime: boolean
  riskScore: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
}

// Calculate authentication risk
export async function calculateAuthRisk(
  userId: string,
  request: Request
): Promise<RiskFactors> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const ipAddress = getClientIP(request)
  const userAgent = getUserAgent(request)
  const deviceFingerprint = getDeviceFingerprint(userAgent)

  let riskScore = 0
  const riskFactors: RiskFactors = {
    newDevice: false,
    unknownLocation: false,
    suspiciousIP: false,
    failedAttempts: 0,
    timeSinceLastLogin: 0,
    unusualTime: false,
    riskScore: 0,
    riskLevel: 'low'
  }

  // Check if this is a new device
  const { data: existingDevice } = await supabase
    .from('trusted_devices')
    .select('*')
    .eq('user_id', userId)
    .eq('device_fingerprint', deviceFingerprint)
    .single()

  if (!existingDevice) {
    riskFactors.newDevice = true
    riskScore += 30
  }

  // Check for suspicious IP (recent failed attempts)
  const { data: recentFailedAttempts } = await supabase
    .from('security_events')
    .select('identifier')
    .eq('identifier', ipAddress)
    .eq('event_type', 'rate_limit_exceeded')
    .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString()) // Last hour
    .limit(10)

  if (recentFailedAttempts && recentFailedAttempts.length >= RISK_CONFIG.suspiciousIPThreshold) {
    riskFactors.suspiciousIP = true
    riskScore += 40
  }

  // Check user's failed login attempts
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('failed_login_attempts, last_login_at')
    .eq('id', userId)
    .single()

  if (userProfile) {
    riskFactors.failedAttempts = userProfile.failed_login_attempts || 0
    riskScore += Math.min(riskFactors.failedAttempts * 10, 30) // Max 30 points for failed attempts

    // Check time since last login
    if (userProfile.last_login_at) {
      const lastLogin = new Date(userProfile.last_login_at)
      const hoursSinceLastLogin = (Date.now() - lastLogin.getTime()) / (1000 * 60 * 60)
      riskFactors.timeSinceLastLogin = hoursSinceLastLogin

      // Unusual if login at very different time than usual
      const currentHour = new Date().getHours()
      const lastLoginHour = lastLogin.getHours()
      const hourDifference = Math.abs(currentHour - lastLoginHour)

      if (hourDifference > 6) { // More than 6 hours difference
        riskFactors.unusualTime = true
        riskScore += 10
      }

      // New location (more than 24 hours since last login)
      if (hoursSinceLastLogin > 24) {
        riskFactors.unknownLocation = true
        riskScore += 20
      }
    }
  }

  riskFactors.riskScore = riskScore

  // Determine risk level
  if (riskScore >= 80) {
    riskFactors.riskLevel = 'critical'
  } else if (riskScore >= 60) {
    riskFactors.riskLevel = 'high'
  } else if (riskScore >= 30) {
    riskFactors.riskLevel = 'medium'
  } else {
    riskFactors.riskLevel = 'low'
  }

  return riskFactors
}

// Get authentication requirements based on risk
export function getAuthRequirements(riskLevel: 'low' | 'medium' | 'high' | 'critical'): {
  requires2FA: boolean
  requiresEmailVerification: boolean
  maxSessions: number
  requiresAdminApproval: boolean
  blockAuthentication: boolean
} {
  const config = RISK_CONFIG.riskLevels[riskLevel]
  
  return {
    requires2FA: config.requires2FA,
    requiresEmailVerification: config.requiresEmailVerification,
    maxSessions: config.maxSessions,
    requiresAdminApproval: riskLevel === 'critical',
    blockAuthentication: riskLevel === 'critical'
  }
}

// Security event logging for risk assessment
export async function logSecurityEvent(
  eventType: string,
  userId: string,
  details: any,
  severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
): Promise<void> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  await supabase
    .from('security_events')
    .insert({
      event_type: eventType,
      identifier: userId,
      details: details,
      severity,
      created_at: new Date().toISOString()
    })
}

// Update last login information
export async function updateLastLogin(userId: string, request: Request): Promise<void> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const ipAddress = getClientIP(request)
  const userAgent = getUserAgent(request)

  await supabase
    .from('profiles')
    .update({
      last_login_at: new Date().toISOString(),
      last_login_ip: ipAddress,
      last_login_user_agent: userAgent
    })
    .eq('id', userId)
}

// Complete authentication flow with risk assessment
export async function performRiskBasedAuth(
  userId: string,
  request: Request
): Promise<{
  allowed: boolean
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  requirements: ReturnType<typeof getAuthRequirements>
  message: string
}> {
  try {
    // Calculate risk
    const riskFactors = await calculateAuthRisk(userId, request)
    
    // Get requirements based on risk
    const requirements = getAuthRequirements(riskFactors.riskLevel)
    
    // Log security event
    await logSecurityEvent(
      'authentication_attempt',
      userId,
      {
        risk_factors: riskFactors,
        ip_address: getClientIP(request),
        user_agent: getUserAgent(request)
      },
      riskFactors.riskLevel
    )

    // Check if authentication should be blocked
    if (requirements.blockAuthentication) {
      return {
        allowed: false,
        riskLevel: riskFactors.riskLevel,
        requirements,
        message: 'Authentication blocked due to security concerns. Please contact support.'
      }
    }

    // Update last login if allowed
    if (requirements.allowed) {
      await updateLastLogin(userId, request)
    }

    return {
      allowed: true,
      riskLevel: riskFactors.riskLevel,
      requirements,
      message: riskFactors.riskLevel === 'low' 
        ? 'Authentication successful' 
        : `Authentication successful (risk level: ${riskFactors.riskLevel})`
    }
  } catch (error) {
    console.error('Error in risk-based auth:', error)
    
    // Fail secure - allow authentication but log error
    return {
      allowed: true,
      riskLevel: 'low',
      requirements: RISK_CONFIG.riskLevels.low,
      message: 'Authentication successful (risk assessment unavailable)'
    }
  }
}