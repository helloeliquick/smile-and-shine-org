/**
 * Eliquery Security: Security Event Alerting
 * Comprehensive security event tracking and alerting
 */

import * as Sentry from '@sentry/nextjs'
import { createClient } from '@supabase/supabase-js'
import { sendWebhookBySeverity } from './webhook-integration'

// ========================================
// SECURITY EVENT TYPES
// ========================================

export enum SecurityEventType {
  // Authentication events
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILURE = 'login_failure',
  ACCOUNT_LOCKED = 'account_locked',
  ACCOUNT_UNLOCKED = 'account_unlocked',
  PASSWORD_CHANGE = 'password_change',
  PASSWORD_RESET = 'password_reset',
  
  // 2FA events
  TWO_FA_ENABLED = 'two_fa_enabled',
  TWO_FA_DISABLED = 'two_fa_disabled',
  TWO_FA_VERIFICATION_SUCCESS = 'two_fa_verification_success',
  TWO_FA_VERIFICATION_FAILURE = 'two_fa_verification_failure',
  
  // Session events
  SESSION_CREATED = 'session_created',
  SESSION_TERMINATED = 'session_terminated',
  SESSION_EXPIRED = 'session_expired',
  SESSION_BINDING_VIOLATION = 'session_binding_violation',
  
  // CSRF events
  CSRF_TOKEN_FAILURE = 'csrf_token_failure',
  CSRF_TOKEN_SUCCESS = 'csrf_token_success',
  
  // XSS events
  XSS_ATTEMPT_DETECTED = 'xss_attempt_detected',
  XSS_PATTERN_FOUND = 'xss_pattern_found',
  
  // Rate limiting events
  RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
  RATE_LIMIT_WARNING = 'rate_limit_warning',
  
  // Input validation events
  VALIDATION_FAILURE = 'validation_failure',
  INVALID_INPUT_DETECTED = 'invalid_input_detected',
  
  // File upload events
  FILE_UPLOAD_REJECTED = 'file_upload_rejected',
  FILE_UPLOAD_SUCCESS = 'file_upload_success',
  
  // Risk assessment events
  HIGH_RISK_LOGIN = 'high_risk_login',
  CRITICAL_RISK_BLOCKED = 'critical_risk_blocked',
  NEW_DEVICE_LOGIN = 'new_device_login',
  
  // IP whitelist events
  IP_WHITELIST_VIOLATION = 'ip_whitelist_violation',
  IP_WHITELIST_ADDED = 'ip_whitelist_added',
  IP_WHITELIST_REMOVED = 'ip_whitelist_removed',
  
  // General security events
  SECURITY_VIOLATION = 'security_violation',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
}

// ========================================
// SEVERITY LEVELS
// ========================================

export enum SecuritySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// ========================================
// SECURITY EVENT INTERFACE
// ========================================

export interface SecurityEvent {
  eventType: SecurityEventType
  severity: SecuritySeverity
  userId?: string
  userEmail?: string
  userRole?: string
  ipAddress?: string
  userAgent?: string
  details?: Record<string, any>
  timestamp: string
  schoolId?: string
}

// ========================================
// ALERT CONFIGURATION
// ========================================

export const ALERT_CONFIG = {
  // Events that trigger immediate alerts
  criticalEvents: [
    SecurityEventType.CRITICAL_RISK_BLOCKED,
    SecurityEventType.ACCOUNT_LOCKED,
    SecurityEventType.SESSION_BINDING_VIOLATION,
    SecurityEventType.IP_WHITELIST_VIOLATION,
    SecurityEventType.XSS_ATTEMPT_DETECTED,
  ],
  
  // Events that trigger warnings
  warningEvents: [
    SecurityEventType.HIGH_RISK_LOGIN,
    SecurityEventType.NEW_DEVICE_LOGIN,
    SecurityEventType.RATE_LIMIT_EXCEEDED,
    SecurityEventType.TWO_FA_VERIFICATION_FAILURE,
  ],
  
  // Events that are informational
  infoEvents: [
    SecurityEventType.LOGIN_SUCCESS,
    SecurityEventType.SESSION_CREATED,
    SecurityEventType.PASSWORD_CHANGE,
    SecurityEventType.TWO_FA_ENABLED,
  ],
  
  // Alert thresholds
  thresholds: {
    failedLoginAttempts: 5,
    rateLimitViolations: 10,
    xssAttempts: 1,
    sessionBindingViolations: 3,
  },
  
  // Alert cooldown (in seconds)
  alertCooldown: 300, // 5 minutes
}

// ========================================
// SECURITY EVENT TRACKING
// ========================================

/**
 * Log a security event
 */
export async function logSecurityEvent(event: SecurityEvent): Promise<void> {
  try {
    // Send to Sentry for monitoring
    Sentry.captureMessage(event.eventType, {
      level: mapSeverityToSentryLevel(event.severity),
      tags: {
        security_event: event.eventType,
        user_id: event.userId || 'anonymous',
        user_role: event.userRole || 'none',
        ip_address: event.ipAddress || 'unknown',
        school_id: event.schoolId || 'none',
      },
      extra: {
        ...event.details,
        timestamp: event.timestamp,
        user_email: event.userEmail,
        user_agent: event.userAgent,
      },
    })
    
    // Store in database for audit trail
    await storeSecurityEventInDatabase(event)
    
    // Check if alert should be triggered
    await checkAndTriggerAlert(event)
  } catch (error) {
    console.error('Failed to log security event:', error)
    // Don't throw - we don't want security logging to break the app
  }
}

/**
 * Store security event in database
 */
async function storeSecurityEventInDatabase(event: SecurityEvent): Promise<void> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    
    await supabase.from('security_events').insert({
      event_type: event.eventType,
      identifier: event.userId || event.ipAddress || 'unknown',
      details: event.details,
      severity: event.severity,
      created_at: event.timestamp,
    })
  } catch (error) {
    console.error('Failed to store security event in database:', error)
  }
}

/**
 * Check if alert should be triggered based on event
 */
async function checkAndTriggerAlert(event: SecurityEvent): Promise<void> {
  const eventType = event.eventType
  const severity = event.severity
  
  // Check if this is a critical event
  if (ALERT_CONFIG.criticalEvents.includes(eventType)) {
    await sendCriticalAlert(event)
    return
  }
  
  // Check if this is a warning event
  if (ALERT_CONFIG.warningEvents.includes(eventType)) {
    await sendWarningAlert(event)
    return
  }
  
  // Check thresholds for repeated events
  await checkEventThresholds(event)
}

/**
 * Check event thresholds for alerting
 */
async function checkEventThresholds(event: SecurityEvent): Promise<void> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    
    // Count similar events in the last hour
    const { count } = await supabase
      .from('security_events')
      .select('*', { count: 'exact', head: true })
      .eq('event_type', event.eventType)
      .gte('created_at', oneHourAgo)
    
    const eventCount = count || 0
    
    // Check thresholds based on event type
    if (event.eventType === SecurityEventType.LOGIN_FAILURE && eventCount >= ALERT_CONFIG.thresholds.failedLoginAttempts) {
      await sendThresholdAlert(event, `Failed login attempts threshold exceeded: ${eventCount}`)
    }
    
    if (event.eventType === SecurityEventType.RATE_LIMIT_EXCEEDED && eventCount >= ALERT_CONFIG.thresholds.rateLimitViolations) {
      await sendThresholdAlert(event, `Rate limit violations threshold exceeded: ${eventCount}`)
    }
    
    if (event.eventType === SecurityEventType.XSS_ATTEMPT_DETECTED && eventCount >= ALERT_CONFIG.thresholds.xssAttempts) {
      await sendThresholdAlert(event, `XSS attempts threshold exceeded: ${eventCount}`)
    }
    
    if (event.eventType === SecurityEventType.SESSION_BINDING_VIOLATION && eventCount >= ALERT_CONFIG.thresholds.sessionBindingViolations) {
      await sendThresholdAlert(event, `Session binding violations threshold exceeded: ${eventCount}`)
    }
  } catch (error) {
    console.error('Failed to check event thresholds:', error)
  }
}

// ========================================
// ALERT SENDING
// ========================================

/**
 * Send critical alert
 */
async function sendCriticalAlert(event: SecurityEvent): Promise<void> {
  console.error('🚨 CRITICAL SECURITY ALERT:', event.eventType, event)
  
  // Send to Sentry as a critical issue
  Sentry.captureException(new Error(`Critical Security Event: ${event.eventType}`), {
    level: 'fatal',
    tags: {
      security_critical: 'true',
      event_type: event.eventType,
    },
    extra: event,
  })
  
  // Send to webhooks
  await sendWebhookBySeverity(event)
  
  // TODO: Send email alert
  // TODO: Send SMS for very critical events
}

/**
 * Send warning alert
 */
async function sendWarningAlert(event: SecurityEvent): Promise<void> {
  console.warn('⚠️ SECURITY WARNING:', event.eventType, event)
  
  // Send to Sentry as a warning
  Sentry.captureMessage(`Security Warning: ${event.eventType}`, {
    level: 'warning',
    tags: {
      security_warning: 'true',
      event_type: event.eventType,
    },
    extra: event,
  })
  
  // Send to webhooks for high severity warnings
  if (event.severity === SecuritySeverity.HIGH) {
    await sendWebhookBySeverity(event)
  }
  
  // TODO: Send email alert
}

/**
 * Send threshold alert
 */
async function sendThresholdAlert(event: SecurityEvent, message: string): Promise<void> {
  console.warn('📊 THRESHOLD ALERT:', message, event)
  
  // Send to Sentry
  Sentry.captureMessage(`Security Threshold Alert: ${message}`, {
    level: 'warning',
    tags: {
      security_threshold: 'true',
      event_type: event.eventType,
    },
    extra: {
      ...event,
      threshold_message: message,
    },
  })
}

// ========================================
// CONVENIENCE FUNCTIONS
// ========================================

/**
 * Log login failure
 */
export async function logLoginFailure(
  email: string,
  ipAddress: string,
  userAgent: string,
  reason: string
): Promise<void> {
  await logSecurityEvent({
    eventType: SecurityEventType.LOGIN_FAILURE,
    severity: SecuritySeverity.MEDIUM,
    userEmail: email,
    ipAddress,
    userAgent,
    details: { reason },
    timestamp: new Date().toISOString(),
  })
}

/**
 * Log successful login
 */
export async function logLoginSuccess(
  userId: string,
  userEmail: string,
  userRole: string,
  ipAddress: string,
  userAgent: string,
  riskLevel: string
): Promise<void> {
  await logSecurityEvent({
    eventType: SecurityEventType.LOGIN_SUCCESS,
    severity: SecuritySeverity.LOW,
    userId,
    userEmail,
    userRole,
    ipAddress,
    userAgent,
    details: { risk_level: riskLevel },
    timestamp: new Date().toISOString(),
  })
}

/**
 * Log XSS attempt
 */
export async function logXSSAttempt(
  userId: string | undefined,
  ipAddress: string,
  userAgent: string,
  input: string,
  pattern: string
): Promise<void> {
  await logSecurityEvent({
    eventType: SecurityEventType.XSS_ATTEMPT_DETECTED,
    severity: SecuritySeverity.HIGH,
    userId,
    ipAddress,
    userAgent,
    details: { 
      input: input.substring(0, 200), // Truncate for safety
      pattern 
    },
    timestamp: new Date().toISOString(),
  })
}

/**
 * Log CSRF failure
 */
export async function logCSRFFailure(
  userId: string | undefined,
  ipAddress: string,
  userAgent: string,
  reason: string
): Promise<void> {
  await logSecurityEvent({
    eventType: SecurityEventType.CSRF_TOKEN_FAILURE,
    severity: SecuritySeverity.HIGH,
    userId,
    ipAddress,
    userAgent,
    details: { reason },
    timestamp: new Date().toISOString(),
  })
}

/**
 * Log rate limit exceeded
 */
export async function logRateLimitExceeded(
  identifier: string,
  endpoint: string,
  limit: number,
  window: string
): Promise<void> {
  await logSecurityEvent({
    eventType: SecurityEventType.RATE_LIMIT_EXCEEDED,
    severity: SecuritySeverity.MEDIUM,
    ipAddress: identifier,
    details: { endpoint, limit, window },
    timestamp: new Date().toISOString(),
  })
}

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Map security severity to Sentry level
 */
function mapSeverityToSentryLevel(severity: SecuritySeverity): 'fatal' | 'error' | 'warning' | 'info' | 'debug' {
  switch (severity) {
    case SecuritySeverity.CRITICAL:
      return 'fatal'
    case SecuritySeverity.HIGH:
      return 'error'
    case SecuritySeverity.MEDIUM:
      return 'warning'
    case SecuritySeverity.LOW:
      return 'info'
    default:
      return 'info'
  }
}

/**
 * Get security statistics for reporting
 */
export async function getSecurityStatistics(hours: number = 24): Promise<{
  totalEvents: number
  criticalEvents: number
  highRiskEvents: number
  mediumRiskEvents: number
  lowRiskEvents: number
  eventsByType: Record<string, number>
  topViolators: Array<{ identifier: string; count: number }>
}> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
    
    // Get total events
    const { count: totalEvents } = await supabase
      .from('security_events')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', since)
    
    // Get events by severity
    const { count: criticalEvents } = await supabase
      .from('security_events')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'critical')
      .gte('created_at', since)
    
    const { count: highRiskEvents } = await supabase
      .from('security_events')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'high')
      .gte('created_at', since)
    
    const { count: mediumRiskEvents } = await supabase
      .from('security_events')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'medium')
      .gte('created_at', since)
    
    const { count: lowRiskEvents } = await supabase
      .from('security_events')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'low')
      .gte('created_at', since)
    
    // Get events by type
    const { data: eventsByTypeData } = await supabase
      .from('security_events')
      .select('event_type')
      .gte('created_at', since)
    
    const eventsByType: Record<string, number> = {}
    eventsByTypeData?.forEach(event => {
      eventsByType[event.event_type] = (eventsByType[event.event_type] || 0) + 1
    })
    
    // Get top violators
    const { data: topViolatorsData } = await supabase
      .from('security_events')
      .select('identifier')
      .gte('created_at', since)
    
    const violatorCounts: Record<string, number> = {}
    topViolatorsData?.forEach(event => {
      violatorCounts[event.identifier] = (violatorCounts[event.identifier] || 0) + 1
    })
    
    const topViolators = Object.entries(violatorCounts)
      .map(([identifier, count]) => ({ identifier, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
    
    return {
      totalEvents: totalEvents || 0,
      criticalEvents: criticalEvents || 0,
      highRiskEvents: highRiskEvents || 0,
      mediumRiskEvents: mediumRiskEvents || 0,
      lowRiskEvents: lowRiskEvents || 0,
      eventsByType,
      topViolators,
    }
  } catch (error) {
    console.error('Failed to get security statistics:', error)
    return {
      totalEvents: 0,
      criticalEvents: 0,
      highRiskEvents: 0,
      mediumRiskEvents: 0,
      lowRiskEvents: 0,
      eventsByType: {},
      topViolators: [],
    }
  }
}