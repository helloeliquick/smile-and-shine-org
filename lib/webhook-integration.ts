/**
 * Eliquery Security: Webhook Integration
 * Send security event notifications to external systems
 */

import { SecurityEvent, SecurityEventType, SecuritySeverity } from './security-alerting'

// ========================================
// WEBHOOK CONFIGURATION
// ========================================

export const WEBHOOK_CONFIG = {
  // Webhook endpoints
  slackWebhookUrl: process.env.SLACK_WEBHOOK_URL,
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL,
  teamsWebhookUrl: process.env.TEAMS_WEBHOOK_URL,
  customWebhookUrl: process.env.CUSTOM_WEBHOOK_URL,
  
  // Retry configuration
  maxRetries: 3,
  retryDelay: 1000, // 1 second
  
  // Timeout
  timeout: 10000, // 10 seconds
}

// ========================================
// WEBHOOK PAYLOAD FORMATTERS
// ========================================

/**
 * Format security event for Slack
 */
export function formatForSlack(event: SecurityEvent): any {
  const severityEmoji = {
    critical: '🚨',
    high: '⚠️',
    medium: '⚡',
    low: 'ℹ️'
  }
  
  const color = {
    critical: '#FF0000',
    high: '#FFA500',
    medium: '#FFFF00',
    low: '#00FF00'
  }
  
  return {
    text: `Security Event: ${event.eventType}`,
    attachments: [
      {
        color: color[event.severity],
        title: `${severityEmoji[event.severity]} ${event.eventType.replace(/_/g, ' ').toUpperCase()}`,
        fields: [
          {
            title: 'Severity',
            value: event.severity.toUpperCase(),
            short: true
          },
          {
            title: 'Timestamp',
            value: new Date(event.timestamp).toLocaleString(),
            short: true
          },
          {
            title: 'User',
            value: event.userEmail || event.userId || 'Unknown',
            short: true
          },
          {
            title: 'Role',
            value: event.userRole || 'N/A',
            short: true
          },
          {
            title: 'IP Address',
            value: event.ipAddress || 'Unknown',
            short: true
          },
          {
            title: 'School ID',
            value: event.schoolId || 'N/A',
            short: true
          }
        ],
        footer: 'Eliquery Security System',
        ts: Math.floor(new Date(event.timestamp).getTime() / 1000)
      }
    ]
  }
}

/**
 * Format security event for Discord
 */
export function formatForDiscord(event: SecurityEvent): any {
  const severityEmoji = {
    critical: '🚨',
    high: '⚠️',
    medium: '⚡',
    low: 'ℹ️'
  }
  
  const color = {
    critical: 16711680, // Red
    high: 16744192, // Orange
    medium: 16776960, // Yellow
    low: 65280 // Green
  }
  
  return {
    embeds: [
      {
        title: `${severityEmoji[event.severity]} ${event.eventType.replace(/_/g, ' ').toUpperCase()}`,
        color: color[event.severity],
        fields: [
          {
            name: 'Severity',
            value: event.severity.toUpperCase(),
            inline: true
          },
          {
            name: 'Timestamp',
            value: new Date(event.timestamp).toLocaleString(),
            inline: true
          },
          {
            name: 'User',
            value: event.userEmail || event.userId || 'Unknown',
            inline: true
          },
          {
            name: 'Role',
            value: event.userRole || 'N/A',
            inline: true
          },
          {
            name: 'IP Address',
            value: event.ipAddress || 'Unknown',
            inline: true
          },
          {
            name: 'School ID',
            value: event.schoolId || 'N/A',
            inline: true
          }
        ],
        footer: {
          text: 'Eliquery Security System'
        },
        timestamp: event.timestamp
      }
    ]
  }
}

/**
 * Format security event for Microsoft Teams
 */
export function formatForTeams(event: SecurityEvent): any {
  const severityColor = {
    critical: 'attention',
    high: 'warning',
    medium: 'accent',
    low: 'good'
  }
  
  return {
    "@type": "MessageCard",
    "@context": "https://schema.org/extensions",
    "summary": `Security Event: ${event.eventType}`,
    "themeColor": severityColor[event.severity] === 'attention' ? 'FF0000' : 
                    severityColor[event.severity] === 'warning' ? 'FFA500' :
                    severityColor[event.severity] === 'accent' ? 'FFFF00' : '00FF00',
    "title": `Security Event: ${event.eventType.replace(/_/g, ' ').toUpperCase()}`,
    "sections": [
      {
        "facts": [
          {
            "name": "Severity",
            "value": event.severity.toUpperCase()
          },
          {
            "name": "Timestamp",
            "value": new Date(event.timestamp).toLocaleString()
          },
          {
            "name": "User",
            "value": event.userEmail || event.userId || 'Unknown'
          },
          {
            "name": "Role",
            "value": event.userRole || 'N/A'
          },
          {
            "name": "IP Address",
            "value": event.ipAddress || 'Unknown'
          },
          {
            "name": "School ID",
            "value": event.schoolId || 'N/A'
          }
        ]
      }
    ]
  }
}

/**
 * Format security event for custom webhook
 */
export function formatForCustom(event: SecurityEvent): any {
  return {
    event: event.eventType,
    severity: event.severity,
    timestamp: event.timestamp,
    data: {
      userId: event.userId,
      userEmail: event.userEmail,
      userRole: event.userRole,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      schoolId: event.schoolId,
      details: event.details
    }
  }
}

// ========================================
// WEBHOOK SENDING
// ========================================

/**
 * Send webhook with retry logic
 */
async function sendWebhook(
  url: string,
  payload: any,
  retryCount: number = 0
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(WEBHOOK_CONFIG.timeout)
    })
    
    if (!response.ok) {
      throw new Error(`Webhook returned status ${response.status}`)
    }
    
    return { success: true }
  } catch (error) {
    if (retryCount < WEBHOOK_CONFIG.maxRetries) {
      // Retry with exponential backoff
      await new Promise(resolve => setTimeout(resolve, WEBHOOK_CONFIG.retryDelay * Math.pow(2, retryCount)))
      return sendWebhook(url, payload, retryCount + 1)
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Send security event to Slack
 */
export async function sendToSlack(event: SecurityEvent): Promise<{ success: boolean; error?: string }> {
  if (!WEBHOOK_CONFIG.slackWebhookUrl) {
    return { success: false, error: 'Slack webhook URL not configured' }
  }
  
  const payload = formatForSlack(event)
  return sendWebhook(WEBHOOK_CONFIG.slackWebhookUrl, payload)
}

/**
 * Send security event to Discord
 */
export async function sendToDiscord(event: SecurityEvent): Promise<{ success: boolean; error?: string }> {
  if (!WEBHOOK_CONFIG.discordWebhookUrl) {
    return { success: false, error: 'Discord webhook URL not configured' }
  }
  
  const payload = formatForDiscord(event)
  return sendWebhook(WEBHOOK_CONFIG.discordWebhookUrl, payload)
}

/**
 * Send security event to Microsoft Teams
 */
export async function sendToTeams(event: SecurityEvent): Promise<{ success: boolean; error?: string }> {
  if (!WEBHOOK_CONFIG.teamsWebhookUrl) {
    return { success: false, error: 'Teams webhook URL not configured' }
  }
  
  const payload = formatForTeams(event)
  return sendWebhook(WEBHOOK_CONFIG.teamsWebhookUrl, payload)
}

/**
 * Send security event to custom webhook
 */
export async function sendToCustom(event: SecurityEvent): Promise<{ success: boolean; error?: string }> {
  if (!WEBHOOK_CONFIG.customWebhookUrl) {
    return { success: false, error: 'Custom webhook URL not configured' }
  }
  
  const payload = formatForCustom(event)
  return sendWebhook(WEBHOOK_CONFIG.customWebhookUrl, payload)
}

// ========================================
// WEBHOOK ROUTING
// ========================================

/**
 * Send security event to all configured webhooks
 */
export async function sendToAllWebhooks(event: SecurityEvent): Promise<{
  slack: { success: boolean; error?: string }
  discord: { success: boolean; error?: string }
  teams: { success: boolean; error?: string }
  custom: { success: boolean; error?: string }
}> {
  const results = {
    slack: await sendToSlack(event),
    discord: await sendToDiscord(event),
    teams: await sendToTeams(event),
    custom: await sendToCustom(event)
  }
  
  return results
}

/**
 * Send security event based on severity
 */
export async function sendWebhookBySeverity(event: SecurityEvent): Promise<void> {
  // Only send webhooks for high and critical events
  if (event.severity !== SecuritySeverity.HIGH && event.severity !== SecuritySeverity.CRITICAL) {
    return
  }
  
  // Send to all configured webhooks
  await sendToAllWebhooks(event)
}

// ========================================
// WEBHOOK MANAGEMENT
// ========================================

/**
 * Test webhook configuration
 */
export async function testWebhook(url: string): Promise<{ success: boolean; error?: string }> {
  const testPayload = {
    text: 'Eliquery Security Webhook Test',
    attachments: [
      {
        color: '#00FF00',
        title: '✅ Webhook Test Successful',
        fields: [
          {
            title: 'Timestamp',
            value: new Date().toISOString(),
            short: true
          },
          {
            title: 'System',
            value: 'Eliquery Security',
            short: true
          }
        ]
      }
    ]
  }
  
  return sendWebhook(url, testPayload)
}

/**
 * Test all configured webhooks
 */
export async function testAllWebhooks(): Promise<{
  slack: { success: boolean; error?: string }
  discord: { success: boolean; error?: string }
  teams: { success: boolean; error?: string }
  custom: { success: boolean; error?: string }
}> {
  const results = {
    slack: WEBHOOK_CONFIG.slackWebhookUrl ? await testWebhook(WEBHOOK_CONFIG.slackWebhookUrl) : { success: false, error: 'Not configured' },
    discord: WEBHOOK_CONFIG.discordWebhookUrl ? await testWebhook(WEBHOOK_CONFIG.discordWebhookUrl) : { success: false, error: 'Not configured' },
    teams: WEBHOOK_CONFIG.teamsWebhookUrl ? await testWebhook(WEBHOOK_CONFIG.teamsWebhookUrl) : { success: false, error: 'Not configured' },
    custom: WEBHOOK_CONFIG.customWebhookUrl ? await testWebhook(WEBHOOK_CONFIG.customWebhookUrl) : { success: false, error: 'Not configured' }
  }
  
  return results
}