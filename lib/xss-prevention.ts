/**
 * Eliquery Security: XSS Prevention Utilities
 * Comprehensive Cross-Site Scripting prevention
 */

// ========================================
// HTML ESCAPING
// ========================================

/**
 * Escape HTML entities to prevent XSS
 */
export function escapeHTML(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Escape HTML attributes
 */
export function escapeAttribute(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Escape JavaScript strings
 */
export function escapeJS(unsafe: string): string {
  return unsafe
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(/\f/g, '\\f')
    .replace(/\b/g, '\\b')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

// ========================================
// URL ENCODING
// ========================================

/**
 * Encode URL component safely
 */
export function encodeURLComponent(unsafe: string): string {
  return encodeURIComponent(unsafe)
}

/**
 * Decode URL component safely
 */
export function decodeURLComponent(encoded: string): string {
  try {
    return decodeURIComponent(encoded)
  } catch {
    return ''
  }
}

/**
 * Sanitize URL to prevent javascript: and data: attacks
 */
export function sanitizeURL(url: string): string {
  const trimmed = url.trim().toLowerCase()
  
  // Block dangerous protocols
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:', 'ftp:']
  for (const protocol of dangerousProtocols) {
    if (trimmed.startsWith(protocol)) {
      return '#'
    }
  }
  
  return url
}

// ========================================
// XSS DETECTION
// ========================================

/**
 * Detect potential XSS patterns in input
 */
export function detectXSS(input: string): boolean {
  const xssPatterns = [
    /<script\b[^>]*>([\s\S]*?)<\/script>/gim,
    /<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim,
    /<object\b[^>]*>([\s\S]*?)<\/object>/gim,
    /<embed\b[^>]*>/gim,
    /on\w+\s*=/gim, // Event handlers like onclick=
    /javascript:/gim,
    /<img[^>]+src\s*=\s*["']?javascript:/gim,
    /<input[^>]+type\s*=\s*["']?image/gim,
    /expression\s*\(/gim, // CSS expression
    /@import\s*url\s*\(/gim, // CSS import
    /<style\b[^>]*>([\s\S]*?)<\/style>/gim,
    /<link\b[^>]*>/gim,
    /<meta\b[^>]*>/gim,
    /document\./gim,
    /window\./gim,
    /alert\s*\(/gim,
    /eval\s*\(/gim,
    /fromCharCode/gim,
    /&#x/gim, // Hex encoding
    /&#/gim, // Entity encoding
  ]
  
  for (const pattern of xssPatterns) {
    if (pattern.test(input)) {
      return true
    }
  }
  
  return false
}

/**
 * Check if input contains suspicious patterns
 */
export function isSuspiciousInput(input: string): boolean {
  const suspiciousPatterns = [
    /<.*>/, // HTML tags
    /&lt;.*&gt;/, // Encoded HTML tags
    /%3C.*%3E/, // URL-encoded HTML tags
    /javascript:/i,
    /on\w+\s*=/i,
    /data:/i,
    /vbscript:/i,
  ]
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(input)) {
      return true
    }
  }
  
  return false
}

// ========================================
// CONTENT SANITIZATION
// ========================================

/**
 * Sanitize user-generated content for safe display
 */
export function sanitizeContent(content: string): string {
  let sanitized = content
  
  // Remove script tags and their content
  sanitized = sanitized.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
  
  // Remove iframes
  sanitized = sanitized.replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, '')
  
  // Remove object tags
  sanitized = sanitized.replace(/<object\b[^>]*>([\s\S]*?)<\/object>/gim, '')
  
  // Remove embed tags
  sanitized = sanitized.replace(/<embed\b[^>]*>/gim, '')
  
  // Remove event handlers from HTML tags
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gim, '')
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^>\s]*/gim, '')
  
  // Remove javascript: from href/src attributes
  sanitized = sanitized.replace(/href\s*=\s*["']?javascript:[^"']*["']?/gim, 'href="#"')
  sanitized = sanitized.replace(/src\s*=\s*["']?javascript:[^"']*["']?/gim, 'src=""')
  
  // Remove data: URIs from src attributes (except images)
  sanitized = sanitized.replace(/src\s*=\s*["']?data:(?!image\/)[^"']*["']?/gim, 'src=""')
  
  // Remove style tags with expressions
  sanitized = sanitized.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gim, (match) => {
    return match.replace(/expression\s*\([^)]*\)/gim, '')
  })
  
  return sanitized
}

/**
 * Allow specific HTML tags while sanitizing
 */
export function sanitizeHTMLWithWhitelist(
  content: string,
  allowedTags: string[] = ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li', 'a', 'span']
): string {
  let sanitized = sanitizeContent(content)
  
  // Remove all HTML tags not in whitelist
  const tagRegex = /<\/?([a-z][a-z0-9]*)[^>]*>/gi
  sanitized = sanitized.replace(tagRegex, (match, tagName) => {
    const isAllowed = allowedTags.includes(tagName.toLowerCase())
    if (isAllowed) {
      // For allowed tags, still remove dangerous attributes
      return match.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gim, '')
                   .replace(/href\s*=\s*["']?javascript:[^"']*["']?/gim, 'href="#"')
    }
    return ''
  })
  
  return sanitized
}

// ========================================
// CSP NONCE GENERATION
// ========================================

/**
 * Generate a random nonce for Content Security Policy
 */
export function generateNonce(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Validate nonce format
 */
export function isValidNonce(nonce: string): boolean {
  return /^[a-f0-9]{32}$/.test(nonce)
}

// ========================================
// RESPONSE HEADERS
// ========================================

/**
 * Get XSS protection headers
 */
export function getXSSProtectionHeaders(): Record<string, string> {
  return {
    'X-XSS-Protection': '1; mode=block',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'nonce-{nonce}'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ')
  }
}

// ========================================
// VALIDATION HELPERS
// ========================================

/**
 * Validate and sanitize user input
 */
export function validateAndSanitize(input: string, options: {
  maxLength?: number
  allowHTML?: boolean
  allowedTags?: string[]
} = {}): { safe: string; valid: boolean; reason?: string } {
  const { maxLength = 10000, allowHTML = false, allowedTags = [] } = options
  
  // Check length
  if (input.length > maxLength) {
    return {
      safe: '',
      valid: false,
      reason: `Input exceeds maximum length of ${maxLength}`
    }
  }
  
  // Detect XSS
  if (detectXSS(input)) {
    return {
      safe: '',
      valid: false,
      reason: 'Input contains potentially dangerous content'
    }
  }
  
  // Sanitize based on options
  let safe = input
  if (allowHTML) {
    safe = sanitizeHTMLWithWhitelist(input, allowedTags)
  } else {
    safe = escapeHTML(input)
  }
  
  return { safe, valid: true }
}

/**
 * Validate JSON data recursively
 */
export function validateJSONForXSS(data: any): boolean {
  if (typeof data === 'string') {
    return !detectXSS(data)
  }
  
  if (Array.isArray(data)) {
    return data.every(validateJSONForXSS)
  }
  
  if (typeof data === 'object' && data !== null) {
    return Object.values(data).every(validateJSONForXSS)
  }
  
  return true
}

// ========================================
// MIDDLEWARE HELPERS
// ========================================

/**
 * Sanitize request body recursively
 */
export function sanitizeRequestBody(body: any): any {
  if (typeof body === 'string') {
    return sanitizeContent(body)
  }
  
  if (Array.isArray(body)) {
    return body.map(sanitizeRequestBody)
  }
  
  if (typeof body === 'object' && body !== null) {
    const sanitized: any = {}
    for (const [key, value] of Object.entries(body)) {
      sanitized[key] = sanitizeRequestBody(value)
    }
    return sanitized
  }
  
  return body
}

/**
 * Sanitize query parameters
 */
export function sanitizeQueryParams(params: Record<string, string | string[]>): Record<string, string> {
  const sanitized: Record<string, string> = {}
  
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      sanitized[key] = value.map(v => sanitizeContent(v)).join(',')
    } else {
      sanitized[key] = sanitizeContent(value)
    }
  }
  
  return sanitized
}