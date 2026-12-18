/**
 * Eliquery Security: Input Sanitization Utilities
 * Comprehensive input sanitization for all user inputs
 */

// ========================================
// STRING SANITIZATION
// ========================================

/**
 * Sanitize a string by removing dangerous characters
 */
export function sanitizeString(input: string, options: {
  trim?: boolean
  lowercase?: boolean
  removeSpaces?: boolean
  maxLength?: number
} = {}): string {
  const { trim = true, lowercase = false, removeSpaces = false, maxLength } = options
  
  let sanitized = input
  
  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '')
  
  // Remove control characters (except newline, tab, carriage return)
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
  
  // Trim if requested
  if (trim) {
    sanitized = sanitized.trim()
  }
  
  // Remove spaces if requested
  if (removeSpaces) {
    sanitized = sanitized.replace(/\s+/g, '')
  }
  
  // Lowercase if requested
  if (lowercase) {
    sanitized = sanitized.toLowerCase()
  }
  
  // Truncate if maxLength is specified
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength)
  }
  
  return sanitized
}

/**
 * Sanitize email address
 */
export function sanitizeEmail(email: string): string {
  return sanitizeString(email.trim().toLowerCase(), {
    maxLength: 255
  })
}

/**
 * Sanitize phone number
 */
export function sanitizePhone(phone: string): string {
  // Keep only digits, +, -, (, ), and spaces
  return phone.replace(/[^\d\+\-\(\)\s]/g, '')
}

/**
 * Sanitize URL
 */
export function sanitizeURL(url: string): string {
  return sanitizeString(url.trim(), {
    maxLength: 2048
  })
}

// ========================================
// NUMBER SANITIZATION
// ========================================

/**
 * Sanitize integer input
 */
export function sanitizeInteger(input: any, options: {
  min?: number
  max?: number
  default?: number
} = {}): number {
  const { min, max, default: defaultValue = 0 } = options
  
  let num = parseInt(input, 10)
  
  if (isNaN(num)) {
    return defaultValue
  }
  
  if (min !== undefined && num < min) {
    return min
  }
  
  if (max !== undefined && num > max) {
    return max
  }
  
  return num
}

/**
 * Sanitize float input
 */
export function sanitizeFloat(input: any, options: {
  min?: number
  max?: number
  default?: number
  decimals?: number
} = {}): number {
  const { min, max, default: defaultValue = 0, decimals } = options
  
  let num = parseFloat(input)
  
  if (isNaN(num)) {
    return defaultValue
  }
  
  if (min !== undefined && num < min) {
    return min
  }
  
  if (max !== undefined && num > max) {
    return max
  }
  
  if (decimals !== undefined) {
    num = parseFloat(num.toFixed(decimals))
  }
  
  return num
}

// ========================================
// BOOLEAN SANITIZATION
// ========================================

/**
 * Sanitize boolean input
 */
export function sanitizeBoolean(input: any, defaultValue = false): boolean {
  if (typeof input === 'boolean') {
    return input
  }
  
  if (typeof input === 'string') {
    const lower = input.toLowerCase().trim()
    if (lower === 'true' || lower === '1' || lower === 'yes') {
      return true
    }
    if (lower === 'false' || lower === '0' || lower === 'no') {
      return false
    }
  }
  
  if (typeof input === 'number') {
    return input !== 0
  }
  
  return defaultValue
}

// ========================================
// ARRAY SANITIZATION
// ========================================

/**
 * Sanitize array of strings
 */
export function sanitizeStringArray(
  input: any[],
  options: {
    maxLength?: number
    itemMaxLength?: number
    unique?: boolean
  } = {}
): string[] {
  const { maxLength, itemMaxLength = 255, unique = false } = options
  
  if (!Array.isArray(input)) {
    return []
  }
  
  let sanitized = input
    .filter(item => typeof item === 'string')
    .map(item => sanitizeString(item, { maxLength: itemMaxLength }))
    .filter(item => item.length > 0)
  
  if (unique) {
    sanitized = [...new Set(sanitized)]
  }
  
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.slice(0, maxLength)
  }
  
  return sanitized
}

/**
 * Sanitize array of integers
 */
export function sanitizeIntegerArray(
  input: any[],
  options: {
    min?: number
    max?: number
    maxLength?: number
    unique?: boolean
  } = {}
): number[] {
  const { min, max, maxLength, unique = false } = options
  
  if (!Array.isArray(input)) {
    return []
  }
  
  let sanitized = input
    .map(item => sanitizeInteger(item, { min, max }))
    .filter(item => !isNaN(item))
  
  if (unique) {
    sanitized = [...new Set(sanitized)]
  }
  
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.slice(0, maxLength)
  }
  
  return sanitized
}

// ========================================
// OBJECT SANITIZATION
// ========================================

/**
 * Sanitize object recursively
 */
export function sanitizeObject(
  obj: any,
  options: {
    allowedKeys?: string[]
    removeNull?: boolean
    removeUndefined?: boolean
    removeEmptyStrings?: boolean
  } = {}
): any {
  const {
    allowedKeys,
    removeNull = false,
    removeUndefined = false,
    removeEmptyStrings = false
  } = options
  
  if (typeof obj !== 'object' || obj === null) {
    return obj
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item, options))
  }
  
  const sanitized: any = {}
  
  for (const [key, value] of Object.entries(obj)) {
    // Check if key is allowed
    if (allowedKeys && !allowedKeys.includes(key)) {
      continue
    }
    
    // Remove null values if requested
    if (removeNull && value === null) {
      continue
    }
    
    // Remove undefined values if requested
    if (removeUndefined && value === undefined) {
      continue
    }
    
    // Remove empty strings if requested
    if (removeEmptyStrings && value === '') {
      continue
    }
    
    // Recursively sanitize nested objects
    sanitized[key] = sanitizeObject(value, options)
  }
  
  return sanitized
}

// ========================================
// FILE PATH SANITIZATION
// ========================================

/**
 * Sanitize file path to prevent directory traversal
 */
export function sanitizeFilePath(path: string): string {
  // Remove null bytes
  let sanitized = path.replace(/\0/g, '')
  
  // Remove directory traversal attempts
  sanitized = sanitized.replace(/\.\.+/g, '')
  
  // Remove absolute paths
  sanitized = sanitized.replace(/^\/+/, '')
  
  // Remove backslashes (Windows path separator)
  sanitized = sanitized.replace(/\\/g, '/')
  
  // Remove multiple consecutive slashes
  sanitized = sanitized.replace(/\/+/g, '/')
  
  // Trim
  sanitized = sanitized.trim()
  
  return sanitized
}

/**
 * Sanitize filename
 */
export function sanitizeFilename(filename: string): string {
  // Remove path separators
  let sanitized = filename.replace(/[\/\\]/g, '')
  
  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '')
  
  // Remove control characters
  sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, '')
  
  // Remove dangerous characters (keep: letters, numbers, hyphens, underscores, dots, spaces)
  sanitized = sanitized.replace(/[^\w\s\-._]/g, '')
  
  // Remove leading/trailing dots and spaces
  sanitized = sanitized.replace(/^[\.\s]+|[\.\s]+$/g, '')
  
  // Limit length
  sanitized = sanitized.substring(0, 255)
  
  return sanitized || 'unnamed'
}

// ========================================
// SQL INJECTION PREVENTION
// ========================================

/**
 * Sanitize input for SQL (basic prevention)
 * Note: Always use parameterized queries instead!
 */
export function sanitizeForSQL(input: string): string {
  // This is a last resort - always use parameterized queries
  return input
    .replace(/'/g, "''") // Escape single quotes
    .replace(/"/g, '""') // Escape double quotes
    .replace(/\\/g, '\\\\') // Escape backslashes
    .replace(/\x00/g, '\\0') // Escape null bytes
    .replace(/\n/g, '\\n') // Escape newlines
    .replace(/\r/g, '\\r') // Escape carriage returns
    .replace(/\x1a/g, '\\Z') // Escape substitute character
}

// ========================================
// COMMAND INJECTION PREVENTION
// ========================================

/**
 * Sanitize input to prevent command injection
 */
export function sanitizeForCommand(input: string): string {
  // Remove shell metacharacters
  return input
    .replace(/[;&|`$()]/g, '')
    .replace(/\$\(/g, '')
    .replace(/`/g, '')
    .replace(/\${/g, '')
}

// ========================================
// JSON SANITIZATION
// ========================================

/**
 * Sanitize JSON object recursively
 */
export function sanitizeJSON(json: any): any {
  if (typeof json === 'string') {
    return sanitizeString(json)
  }
  
  if (typeof json === 'number') {
    return json
  }
  
  if (typeof json === 'boolean') {
    return json
  }
  
  if (json === null) {
    return null
  }
  
  if (Array.isArray(json)) {
    return json.map(sanitizeJSON)
  }
  
  if (typeof json === 'object') {
    const sanitized: any = {}
    for (const [key, value] of Object.entries(json)) {
      sanitized[sanitizeString(key)] = sanitizeJSON(value)
    }
    return sanitized
  }
  
  return json
}

// ========================================
// COMBINED SANITIZATION
// ========================================

/**
 * Comprehensive sanitization for user input
 */
export function sanitizeInput(
  input: any,
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'email' | 'url' | 'phone' = 'string',
  options: any = {}
): any {
  switch (type) {
    case 'string':
      return sanitizeString(input, options)
    case 'number':
      return sanitizeInteger(input, options)
    case 'boolean':
      return sanitizeBoolean(input, options.default)
    case 'array':
      return sanitizeStringArray(input, options)
    case 'object':
      return sanitizeObject(input, options)
    case 'email':
      return sanitizeEmail(input)
    case 'url':
      return sanitizeURL(input)
    case 'phone':
      return sanitizePhone(input)
    default:
      return sanitizeString(input, options)
  }
}

// ========================================
// REQUEST BODY SANITIZATION
// ========================================

/**
 * Sanitize entire request body
 */
export function sanitizeRequestBody(body: any, schema?: {
  [key: string]: {
    type: string
    options?: any
  }
}): any {
  if (!schema) {
    // Deep sanitize everything
    return sanitizeJSON(body)
  }
  
  const sanitized: any = {}
  
  for (const [key, config] of Object.entries(schema)) {
    if (body[key] !== undefined) {
      sanitized[key] = sanitizeInput(body[key], config.type, config.options)
    }
  }
  
  return sanitized
}