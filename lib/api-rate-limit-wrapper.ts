/**
 * API Rate Limiting Wrapper
 * Easy-to-use wrapper for applying rate limiting to API routes
 */

import { NextRequest, NextResponse } from 'next/server'
import { rateLimitMiddleware, addRateLimitHeaders, RATE_LIMIT_CONFIGS } from './rate-limit'
import { addSecurityHeaders } from './security-headers'

/**
 * Wrapper function for API routes with rate limiting
 * Usage: export const GET = withRateLimit(handler, 'apiRead')
 */
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  endpointType: keyof typeof RATE_LIMIT_CONFIGS,
  customEndpoint?: string
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Apply rate limiting
    const rateLimitResponse = await rateLimitMiddleware(request, endpointType, customEndpoint)
    if (rateLimitResponse) {
      return addSecurityHeaders(rateLimitResponse)
    }

    // Call the original handler
    const response = await handler(request)
    
    // Add security headers to response
    return addSecurityHeaders(response)
  }
}

/**
 * Wrapper for read-heavy API endpoints
 */
export function withReadRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return withRateLimit(handler, 'apiRead')
}

/**
 * Wrapper for write-heavy API endpoints
 */
export function withWriteRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return withRateLimit(handler, 'apiWrite')
}

/**
 * Wrapper for bulk operations
 */
export function withBulkRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return withRateLimit(handler, 'apiBulk')
}

/**
 * Wrapper for public endpoints
 */
export function withPublicRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return withRateLimit(handler, 'public')
}

/**
 * Async wrapper for async API routes
 */
export async function applyRateLimiting(
  request: NextRequest,
  endpointType: keyof typeof RATE_LIMIT_CONFIGS,
  customEndpoint?: string
): Promise<{ allowed: boolean; response?: NextResponse }> {
  const rateLimitResponse = await rateLimitMiddleware(request, endpointType, customEndpoint)
  
  if (rateLimitResponse) {
    return {
      allowed: false,
      response: addSecurityHeaders(rateLimitResponse)
    }
  }
  
  return { allowed: true }
}