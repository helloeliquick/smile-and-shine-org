/**
 * Eliquery Security: Security Headers Configuration
 * Comprehensive security headers for Next.js applications
 * No external subscriptions required
 */

import { NextResponse } from 'next/server'

// Security headers configuration
export const SECURITY_HEADERS = {
  // HSTS: Force HTTPS for 1 year
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  
  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',
  
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  
  // Enable XSS protection
  'X-XSS-Protection': '1; mode=block',
  
  // Referrer policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // Permissions policy (formerly Feature Policy)
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  
  // Content Security Policy (basic version)
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    "img-src 'self' data: https: blob:",
    "font-src 'self' https://cdn.jsdelivr.net",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests"
  ].join('; ')
}

// CORS configuration
export const CORS_CONFIG = {
  // Allowed origins for development (restrict in production)
  allowedOrigins: process.env.NODE_ENV === 'production' 
    ? ['https://your-domain.com'] // Replace with your actual domain
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  
  // Allowed methods
  allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  
  // Allowed headers
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  
  // Exposed headers
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
  
  // Credentials
  allowCredentials: true,
  
  // Max age for preflight requests
  maxAge: 86400 // 24 hours
}

// Function to add security headers to response
export function addSecurityHeaders(response: NextResponse): NextResponse {
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  
  return response
}

// Function to add CORS headers to response
export function addCorsHeaders(
  response: NextResponse,
  origin?: string
): NextResponse {
  // Check if origin is allowed
  const isOriginAllowed = origin && CORS_CONFIG.allowedOrigins.includes(origin)
  
  if (isOriginAllowed) {
    response.headers.set('Access-Control-Allow-Origin', origin)
  }
  
  response.headers.set('Access-Control-Allow-Methods', CORS_CONFIG.allowedMethods.join(', '))
  response.headers.set('Access-Control-Allow-Headers', CORS_CONFIG.allowedHeaders.join(', '))
  response.headers.set('Access-Control-Expose-Headers', CORS_CONFIG.exposedHeaders.join(', '))
  
  if (CORS_CONFIG.allowCredentials) {
    response.headers.set('Access-Control-Allow-Credentials', 'true')
  }
  
  response.headers.set('Access-Control-Max-Age', CORS_CONFIG.maxAge.toString())
  
  return response
}

// Handle preflight OPTIONS requests
export function handleCorsPreflight(request: Request): NextResponse | null {
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 204 })
    const origin = request.headers.get('origin')
    return addCorsHeaders(response, origin)
  }
  
  return null
}

// Combined security middleware
export function securityMiddleware(request: Request, response: NextResponse): NextResponse {
  const origin = request.headers.get('origin')
  
  // Add CORS headers
  addCorsHeaders(response, origin)
  
  // Add security headers
  addSecurityHeaders(response)
  
  return response
}

// Content Security Policy for different environments
export function getCSPForEnvironment(): string {
  const isDevelopment = process.env.NODE_ENV === 'development'
  
  if (isDevelopment) {
    // More permissive CSP for development
    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' *",
      "style-src 'self' 'unsafe-inline' *",
      "img-src 'self' data: * blob:",
      "font-src 'self' *",
      "connect-src 'self' *"
    ].join('; ')
  }
  
  // Strict CSP for production
  return SECURITY_HEADERS['Content-Security-Policy']
}

// Nonce-based CSP for dynamic content
export function getNonceBasedCSP(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://cdn.jsdelivr.net`,
    `style-src 'self' 'nonce-${nonce}' https://cdn.jsdelivr.net`,
    "img-src 'self' data: https: blob:",
    "font-src 'self' https://cdn.jsdelivr.net",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co"
  ].join('; ')
}