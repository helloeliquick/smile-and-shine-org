/**
 * Eliquery Security: Password Policies and Validation
 * Enhanced password security without external dependencies
 */

import * as zod from 'zod'

// Enhanced password policy configuration
export const PASSWORD_POLICY = {
  minLength: 8,
  maxLength: 128,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  preventCommonPasswords: true,
  preventPersonalInfo: true,
  expiryDays: 90, // Password expiry in days
  preventReuse: 5, // Prevent reuse of last 5 passwords
  minUniqueChars: 6, // Minimum unique characters
}

// Common weak passwords to prevent
const COMMON_PASSWORDS = [
  'password', '123456', '12345678', 'qwerty', 'abc123',
  'password1', 'password123', 'admin', 'letmein', 'welcome',
  'monkey', 'dragon', 'master', 'sunshine', 'princess',
  'football', 'baseball', 'soccer', 'hockey', 'basketball',
  'iloveyou', 'trustno1', 'charlie', 'andrew', 'michael',
  'jennifer', 'joshua', 'amanda', 'jessica', 'matthew'
]

// Patterns to detect personal information
const PERSONAL_INFO_PATTERNS = [
  /\b(email|name|user|login|password)\b/i,
  /\b\d{4}\b/, // Likely year or date
  /\b[A-Z][a-z]+\b[A-Z][a-z]+\b/, // Likely name pattern
]

// Zod schema for password validation
export const passwordSchema = zod.object({
  password: zod.string()
    .min(PASSWORD_POLICY.minLength, `Password must be at least ${PASSWORD_POLICY.minLength} characters`)
    .max(PASSWORD_POLICY.maxLength, `Password must be at most ${PASSWORD_POLICY.maxLength} characters`)
    .refine(password => {
      if (PASSWORD_POLICY.requireUppercase && !/[A-Z]/.test(password)) {
        return false
      }
      return true
    }, 'Password must contain at least one uppercase letter')
    .refine(password => {
      if (PASSWORD_POLICY.requireLowercase && !/[a-z]/.test(password)) {
        return false
      }
      return true
    }, 'Password must contain at least one lowercase letter')
    .refine(password => {
      if (PASSWORD_POLICY.requireNumbers && !/\d/.test(password)) {
        return false
      }
      return true
    }, 'Password must contain at least one number')
    .refine(password => {
      if (PASSWORD_POLICY.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return false
      }
      return true
    }, 'Password must contain at least one special character')
    .refine(password => {
      if (PASSWORD_POLICY.minUniqueChars) {
        const uniqueChars = new Set(password.toLowerCase()).size
        if (uniqueChars < PASSWORD_POLICY.minUniqueChars) {
          return false
        }
      }
      return true
    }, `Password must contain at least ${PASSWORD_POLICY.minUniqueChars} unique characters`)
    .refine(password => {
      if (PASSWORD_POLICY.preventCommonPasswords) {
        const lowerPassword = password.toLowerCase()
        if (COMMON_PASSWORDS.some(common => lowerPassword.includes(common))) {
          return false
        }
      }
      return true
    }, 'Password is too common or predictable')
    .refine(password => {
      if (PASSWORD_POLICY.preventPersonalInfo) {
        if (PERSONAL_INFO_PATTERNS.some(pattern => pattern.test(password))) {
          return false
        }
      }
      return true
    }, 'Password should not contain personal information or common words'),
  confirmPassword: zod.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
})

// Password strength calculator
export function calculatePasswordStrength(password: string): {
  score: number
  level: 'weak' | 'fair' | 'good' | 'strong' | 'very strong'
  feedback: string[]
} {
  let score = 0
  const feedback: string[] = []

  // Length check
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1
  else feedback.push('Consider using a longer password')

  // Character variety
  if (/[a-z]/.test(password)) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1
  else feedback.push('Add special characters for stronger security')

  // Character uniqueness
  const uniqueChars = new Set(password.toLowerCase()).size
  if (uniqueChars >= password.length * 0.7) score += 1
  else feedback.push('Use more unique characters')

  // Not common
  const lowerPassword = password.toLowerCase()
  if (!COMMON_PASSWORDS.some(common => lowerPassword.includes(common))) score += 1
  else feedback.push('Avoid common passwords')

  // Determine level
  let level: 'weak' | 'fair' | 'good' | 'strong' | 'very strong'
  if (score <= 2) level = 'weak'
  else if (score <= 4) level = 'fair'
  else if (score <= 6) level = 'good'
  else if (score <= 7) level = 'strong'
  else level = 'very strong'

  return { score, level, feedback }
}

// Password expiry check
export function isPasswordExpired(lastChanged: string): boolean {
  if (!lastChanged) return true
  
  const lastChangedDate = new Date(lastChanged)
  const expiryDate = new Date()
  expiryDate.setDate(expiryDate.getDate() + PASSWORD_POLICY.expiryDays)
  
  return lastChangedDate > expiryDate
}

// Password hash comparison (for history check)
export async function isPasswordReused(
  newPassword: string,
  passwordHistory: string[]
): Promise<boolean> {
  if (!passwordHistory || passwordHistory.length === 0) return false
  
  // Check against last N passwords
  const recentPasswords = passwordHistory.slice(0, PASSWORD_POLICY.preventReuse)
  
  for (const oldPassword of recentPasswords) {
    // In production, use bcrypt.compare()
    // For now, simple comparison (upgrade this in production)
    if (newPassword === oldPassword) {
      return true
    }
  }
  
  return false
}

// Password suggestion generator
export function generateSecurePassword(length: number = 16): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?'
  
  const allChars = uppercase + lowercase + numbers + special
  let password = ''
  
  // Ensure at least one of each required character type
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += special[Math.floor(Math.random() * special.length)]
  
  // Fill the rest with random characters
  for (let i = 4; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)]
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('')
}

// Validation function for API routes
export async function validatePassword(
  password: string,
  confirmPassword: string,
  userInfo?: { email?: string; firstName?: string; lastName?: string }
): Promise<{ valid: boolean; errors: string[]; strength?: ReturnType<typeof calculatePasswordStrength> }> {
  const errors: string[] = []

  // Basic validation
  if (!password) {
    errors.push('Password is required')
    return { valid: false, errors }
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match')
  }

  // Length validation
  if (password.length < PASSWORD_POLICY.minLength) {
    errors.push(`Password must be at least ${PASSWORD_POLICY.minLength} characters`)
  }

  if (password.length > PASSWORD_POLICY.maxLength) {
    errors.push(`Password must be at most ${PASSWORD_POLICY.maxLength} characters`)
  }

  // Character requirements
  if (PASSWORD_POLICY.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }

  if (PASSWORD_POLICY.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }

  if (PASSWORD_POLICY.requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number')
  }

  if (PASSWORD_POLICY.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character')
  }

  // Unique characters check
  if (PASSWORD_POLICY.minUniqueChars) {
    const uniqueChars = new Set(password.toLowerCase()).size
    if (uniqueChars < PASSWORD_POLICY.minUniqueChars) {
      errors.push(`Password must contain at least ${PASSWORD_POLICY.minUniqueChars} unique characters`)
    }
  }

  // Common password check
  if (PASSWORD_POLICY.preventCommonPasswords) {
    const lowerPassword = password.toLowerCase()
    if (COMMON_PASSWORDS.some(common => lowerPassword.includes(common))) {
      errors.push('Password is too common or predictable')
    }
  }

  // Personal information check
  if (PASSWORD_POLICY.preventPersonalInfo && userInfo) {
    const personalInfo = [
      ...(userInfo.email ? [userInfo.email.split('@')[0]] : []),
      ...(userInfo.firstName ? [userInfo.firstName.toLowerCase()] : []),
      ...(userInfo.lastName ? [userInfo.lastName.toLowerCase()] : [])
    ]

    const lowerPassword = password.toLowerCase()
    for (const info of personalInfo) {
      if (info && lowerPassword.includes(info.toLowerCase())) {
        errors.push('Password should not contain personal information')
        break
      }
    }
  }

  // Calculate strength
  const strength = calculatePasswordStrength(password)

  return {
    valid: errors.length === 0,
    errors,
    strength
  }
}

// Password change requirement check
export function requiresPasswordChange(user: {
  force_password_change?: boolean
  password_changed_at?: string
}): boolean {
  // Explicitly forced change
  if (user.force_password_change) return true

  // Password expired
  if (user.password_changed_at && isPasswordExpired(user.password_changed_at)) {
    return true
  }

  // Never changed password
  if (!user.password_changed_at) return true

  return false
}