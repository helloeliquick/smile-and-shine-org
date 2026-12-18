/**
 * Eliquery Security: CSRF Protection
 * Cross-Site Request Forgery prevention with token-based protection
 */

import { cookies } from 'next/headers'
import { logCSRFFailure } from './security-alerting'

// ========================================
// CSRF CONFIGURATION
// ========================================

export const CSRF_CONFIG = {
  tokenLength: 32,
  tokenExpiration: 3600, // 1 hour in seconds
  cookieName: 'csrf_token',
  headerName: 'X-CSRF-Token',
  formFieldName: 'csrf_token'
}

// ========================================
// TOKEN GENERATION
// ========================================

/**
 * Generate a random CSRF token
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(CSRF_CONFIG.tokenLength)
  crypto.getRandomValues(array)
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Generate a CSRF token with timestamp
 */
export function generateCSRFTokenWithTimestamp(): string {
  const timestamp = Date.now()
  const token = generateCSRFToken()
  return `${timestamp}:${token}`
}

/**
 * Parse CSRF token with timestamp
 */
export function parseCSRFToken(tokenWithTimestamp: string): {
  timestamp: number
  token: string
} | null {
  const parts = tokenWithTimestamp.split(':')
  if (parts.length !== 2) {
    return null
  }
  
  const timestamp = parseInt(parts[0], 10)
  const token = parts[1]
  
  if (isNaN(timestamp)) {
    return null
  }
  
  return { timestamp, token }
}

// ========================================
// TOKEN VALIDATION
// ========================================

/**
 * Validate CSRF token format
 */
export function isValidCSRFTokenFormat(token: string): boolean {
  // Check if it's a simple token (64 hex chars)
  if (/^[a-f0-9]{64}$/.test(token)) {
    return true
  }
  
  // Check if it's a token with timestamp
  const parsed = parseCSRFToken(token)
  if (!parsed) {
    return false
  }
  
  // Check timestamp format
  return /^[a-f0-9]{64}$/.test(parsed.token)
}

/**
 * Check if CSRF token is expired
 */
export function isCSRFTokenExpired(token: string): boolean {
  const parsed = parseCSRFToken(token)
  if (!parsed) {
    // Simple token format - assume not expired
    return false
  }
  
  const now = Date.now()
  const age = (now - parsed.timestamp) / 1000 // Convert to seconds
  
  return age > CSRF_CONFIG.tokenExpiration
}

/**
 * Verify CSRF token matches expected value
 */
export function verifyCSRFToken(
  providedToken: string,
  expectedToken: string
): boolean {
  // Check format
  if (!isValidCSRFTokenFormat(providedToken)) {
    return false
  }
  
  // Check expiration
  if (isCSRFTokenExpired(providedToken)) {
    return false
  }
  
  // For simple comparison, extract just the token part
  const providedTokenPart = parseCSRFToken(providedToken)?.token || providedToken
  const expectedTokenPart = parseCSRFToken(expectedToken)?.token || expectedToken
  
  // Use constant-time comparison to prevent timing attacks
  return constantTimeCompare(providedTokenPart, expectedTokenPart)
}

/**
 * Constant-time string comparison to prevent timing attacks
 */
function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false
  }
  
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  
  return result === 0
}

// ========================================
// COOKIE MANAGEMENT
// ========================================

/**
 * Set CSRF token in cookie
 */
export async function setCSRFCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  
  cookieStore.set(CSRF_CONFIG.cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: CSRF_CONFIG.tokenExpiration
  })
}

/**
 * Get CSRF token from cookie
 */
export async function getCSRFCookie(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get(CSRF_CONFIG.cookieName)?.value
}

/**
 * Delete CSRF token from cookie
 */
export async function deleteCSRFCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(CSRF_CONFIG.cookieName)
}

/**
 * Generate and set CSRF token
 */
export async function generateAndSetCSRFToken(): Promise<string> {
  const token = generateCSRFTokenWithTimestamp()
  await setCSRFCookie(token)
  return token
}

// ========================================
// REQUEST VALIDATION
// ========================================

/**
 * Extract CSRF token from request
 */
export function extractCSRFTokenFromRequest(request: Request): string | null {
  // Try header first
  const headerToken = request.headers.get(CSRF_CONFIG.headerName)
  if (headerToken) {
    return headerToken
  }
  
  // Try to parse from body (for form submissions)
  // Note: This requires the body to be parsed separately
  return null
}

/**
 * Validate CSRF token for a request
 */
export async function validateCSRFRequest(request: Request): Promise<{
  valid: boolean
  error?: string
}> {
  // Skip validation for GET, HEAD, OPTIONS (safe methods)
  const method = request.method.toUpperCase()
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return { valid: true }
  }
  
  // Get token from cookie
  const cookieToken = await getCSRFCookie()
  if (!cookieToken) {
    return {
      valid: false,
      error: 'CSRF token not found in cookie'
    }
  }
  
  // Get token from request
  const requestToken = extractCSRFTokenFromRequest(request)
  if (!requestToken) {
    return {
      valid: false,
      error: 'CSRF token not found in request'
    }
  }
  
  // Verify tokens match
  if (!verifyCSRFToken(requestToken, cookieToken)) {
    return {
      valid: false,
      error: 'CSRF token validation failed'
    }
  }
  
  return { valid: true }
}

// ========================================
// MIDDLEWARE WRAPPER
// ========================================

/**
 * CSRF protection middleware for API routes
 */
export async function csrfProtection(request: Request): Promise<{
  valid: boolean
  error?: string
  newToken?: string
}> {
  const validation = await validateCSRFRequest(request)
  
  if (!validation.valid) {
    // Log CSRF failure
    const headers = request.headers
    const ipAddress = headers.get('x-forwarded-for') || headers.get('x-real-ip') || 'unknown'
    const userAgent = headers.get('user-agent') || 'unknown'
    
    await logCSRFFailure(
      undefined, // userId not available in request
      ipAddress,
      userAgent,
      validation.error || 'Unknown reason'
    )
    
    return validation
  }
  
  // Generate new token for next request (double-submit cookie pattern)
  const newToken = await generateAndSetCSRFToken()
  
  return { valid: true, newToken }
}

/**
 * CSRF token refresh (for SPA)
 */
export async function refreshCSRFToken(): Promise<string> {
  return await generateAndSetCSRFToken()
}

// ========================================
// CLIENT-SIDE HELPERS
// ========================================

/**
 * Get CSRF token for client-side requests
 * This should be called from an API endpoint
 */
export async function getCSRFTokenForClient(): Promise<{
  token: string
  headerName: string
  formFieldName: string
}> {
  const token = await getCSRFCookie()
  
  if (!token) {
    // Generate new token if none exists
    const newToken = await generateAndSetCSRFToken()
    return {
      token: newToken,
      headerName: CSRF_CONFIG.headerName,
      formFieldName: CSRF_CONFIG.formFieldName
    }
  }
  
  return {
    token,
    headerName: CSRF_CONFIG.headerName,
    formFieldName: CSRF_CONFIG.formFieldName
  }
}

// ========================================
// ENDPOINT FOR CLIENTS
// ========================================

/**
 * Create an API endpoint to provide CSRF token to clients
 * This should be used in a Next.js API route
 */
export async function createCSRFTokenEndpoint() {
  const token = await refreshCSRFToken()
  
  return {
    token,
    headerName: CSRF_CONFIG.headerName,
    formFieldName: CSRF_CONFIG.formFieldName
  }
}