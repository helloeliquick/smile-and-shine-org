/**
 * Eliquery Security: Rate Limiting Middleware
 * Free implementation using Supabase PostgreSQL
 * No external subscriptions required
 */

import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Rate limit configurations for different endpoint types
export const RATE_LIMIT_CONFIGS = {
  // Authentication endpoints - Very strict
  login: {
    maxRequests: 5,
    windowMinutes: 15,
    description: 'Login attempts'
  },
  signup: {
    maxRequests: 3,
    windowMinutes: 60,
    description: 'Signup attempts'
  },
  forgotPassword: {
    maxRequests: 3,
    windowMinutes: 60,
    description: 'Password reset attempts'
  },
  
  // API endpoints - Moderate limits
  apiRead: {
    maxRequests: 100,
    windowMinutes: 1,
    description: 'API read operations'
  },
  apiWrite: {
    maxRequests: 20,
    windowMinutes: 1,
    description: 'API write operations'
  },
  apiBulk: {
    maxRequests: 5,
    windowMinutes: 60,
    description: 'Bulk operations'
  },
  
  // Public endpoints - Lenient but protected
  public: {
    maxRequests: 1000,
    windowMinutes: 1,
    description: 'Public endpoint access'
  }
}

// Error class for rate limit violations
export class RateLimitError extends Error {
  constructor(
    public limit: number,
    public remaining: number,
    public resetTime: Date,
    message: string = 'Rate limit exceeded'
  ) {
    super(message)
    this.name = 'RateLimitError'
  }
}

// Get client IP address from request
export function getClientIP(request: NextRequest): string {
  // Try various headers for IP
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  const cfIP = request.headers.get('cf-connecting-ip')
  
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  if (cfIP) {
    return cfIP
  }
  
  // Fallback to a hash of the request if no IP found
  return 'unknown-' + request.headers.get('user-agent')?.substring(0, 50) || 'unknown'
}

// Get user identifier from session (if available)
export function getUserIdentifier(request: NextRequest): string | null {
  // Try to get user ID from various sources
  const userId = request.headers.get('x-user-id')
  const sessionToken = request.headers.get('authorization')
  
  if (userId) {
    return `user-${userId}`
  }
  
  if (sessionToken) {
    return `session-${sessionToken.substring(0, 20)}`
  }
  
  return null
}

// Main rate limiting function
export async function checkRateLimit(
  identifier: string,
  endpoint: string,
  config: { maxRequests: number; windowMinutes: number }
): Promise<{
  allowed: boolean
  remaining: number
  resetTime: Date
  currentCount: number
}> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Call the database function
    const { data, error } = await supabase.rpc('check_rate_limit', {
      p_identifier: identifier,
      p_endpoint: endpoint,
      p_max_requests: config.maxRequests,
      p_window_minutes: config.windowMinutes
    })

    if (error) {
      console.error('Rate limit check error:', error)
      // Fail open - allow request if rate limiting fails
      return {
        allowed: true,
        remaining: config.maxRequests,
        resetTime: new Date(Date.now() + config.windowMinutes * 60 * 1000),
        currentCount: 0
      }
    }

    return {
      allowed: data.allowed,
      remaining: data.remaining,
      resetTime: new Date(data.reset_time),
      currentCount: data.current_count
    }
  } catch (error) {
    console.error('Rate limit check exception:', error)
    // Fail open - allow request if rate limiting fails
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetTime: new Date(Date.now() + config.windowMinutes * 60 * 1000),
      currentCount: 0
    }
  }
}

// Check multiple rate limits (for complex scenarios)
export async function checkMultipleRateLimits(
  identifier: string,
  endpoint: string,
  limits: Array<{ maxRequests: number; windowMinutes: number }>
): Promise<{
  allowed: boolean
  remaining: number
  resetTime: Date
  currentCount: number
}> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabase.rpc('check_multiple_rate_limits', {
      p_identifier: identifier,
      p_endpoint: endpoint,
      p_limits: JSON.stringify(limits)
    })

    if (error) {
      console.error('Multiple rate limit check error:', error)
      return {
        allowed: true,
        remaining: 999999,
        resetTime: new Date(Date.now() + 60 * 1000),
        currentCount: 0
      }
    }

    return {
      allowed: data.allowed,
      remaining: data.remaining,
      resetTime: new Date(data.reset_time),
      currentCount: data.current_count
    }
  } catch (error) {
    console.error('Multiple rate limit check exception:', error)
    return {
      allowed: true,
      remaining: 999999,
      resetTime: new Date(Date.now() + 60 * 1000),
      currentCount: 0
    }
  }
}

// Middleware function for Next.js API routes
export async function rateLimitMiddleware(
  request: NextRequest,
  endpointType: keyof typeof RATE_LIMIT_CONFIGS,
  customEndpoint?: string
): Promise<NextResponse | null> {
  const config = RATE_LIMIT_CONFIGS[endpointType]
  const endpoint = customEndpoint || endpointType

  // Get identifiers
  const ip = getClientIP(request)
  const userIdentifier = getUserIdentifier(request)
  
  // Use both IP and user identifier for rate limiting
  const identifiers = [
    `ip-${ip}`,
    ...(userIdentifier ? [`user-${userIdentifier}`] : [])
  ]

  // Check rate limits for all identifiers
  for (const identifier of identifiers) {
    const result = await checkRateLimit(identifier, endpoint, config)
    
    if (!result.allowed) {
      // Log the rate limit violation
      console.warn(`Rate limit exceeded for ${identifier} on ${endpoint}`)
      
      // Return rate limit response
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: `Too many requests. Please try again later.`,
          retryAfter: Math.ceil((result.resetTime.getTime() - Date.now()) / 1000),
          limit: config.maxRequests,
          remaining: result.remaining,
          resetTime: result.resetTime.toISOString()
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': config.maxRequests.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': result.resetTime.toISOString(),
            'Retry-After': Math.ceil((result.resetTime.getTime() - Date.now()) / 1000).toString()
          }
        }
      )
    }
  }

  // Rate limit check passed
  return null
}

// Specific middleware for authentication endpoints
export async function authRateLimitMiddleware(
  request: NextRequest,
  authType: 'login' | 'signup' | 'forgotPassword'
): Promise<NextResponse | null> {
  const ip = getClientIP(request)
  const email = await request.clone().json().then(body => body.email).catch(() => null)
  
  // Use both IP and email for rate limiting
  const identifiers = [
    `ip-${ip}`,
    ...(email ? [`email-${email.toLowerCase()}`] : [])
  ]

  const config = RATE_LIMIT_CONFIGS[authType]
  
  for (const identifier of identifiers) {
    const result = await checkRateLimit(identifier, `auth-${authType}`, config)
    
    if (!result.allowed) {
      console.warn(`Auth rate limit exceeded for ${identifier} on ${authType}`)
      
      return NextResponse.json(
        {
          error: 'Too many attempts',
          message: `Too many ${authType} attempts. Please try again later.`,
          retryAfter: Math.ceil((result.resetTime.getTime() - Date.now()) / 1000)
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': config.maxRequests.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': result.resetTime.toISOString(),
            'Retry-After': Math.ceil((result.resetTime.getTime() - Date.now()) / 1000).toString()
          }
        }
      )
    }
  }

  return null
}

// Get security statistics (for admin dashboard)
export async function getSecurityStats(hours: number = 24) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabase.rpc('get_security_stats', {
      p_hours: hours
    })

    if (error) {
      console.error('Security stats error:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Security stats exception:', error)
    return null
  }
}

// Helper function to add rate limit headers to successful responses
export function addRateLimitHeaders(
  response: NextResponse,
  limit: number,
  remaining: number,
  resetTime: Date
): NextResponse {
  response.headers.set('X-RateLimit-Limit', limit.toString())
  response.headers.set('X-RateLimit-Remaining', remaining.toString())
  response.headers.set('X-RateLimit-Reset', resetTime.toISOString())
  return response
}