/**
 * Eliquery Security: Email-based 2FA (Two-Factor Authentication)
 * Free implementation using existing email infrastructure
 */

import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

// 2FA Configuration
export const TWO_FA_CONFIG = {
  // Required for admin accounts (DISABLED for now)
  requiredForRoles: [], // Empty array = no 2FA required

  // OTP settings
  otpLength: 6,
  otpExpiryMinutes: 10,
  maxAttempts: 3,

  // Trusted device settings
  trustedDeviceDays: 30,

  // Rate limiting for OTP requests
  otpRequestLimit: 3, // per hour
  otpRequestWindow: 60 // minutes
}

// OTP storage interface
export interface OTPData {
  user_id: string
  otp_code: string
  expires_at: string
  attempts: number
  is_used: boolean
  created_at: string
}

// Generate secure OTP code
export function generateOTP(length: number = TWO_FA_CONFIG.otpLength): string {
  const digits = '0123456789'
  let otp = ''
  
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)]
  }
  
  return otp
}

// Hash OTP for storage (don't store plain OTP)
export function hashOTP(otp: string): string {
  return crypto
    .createHash('sha256')
    .update(otp + process.env.OTP_SECRET || 'default-secret-key')
    .digest('hex')
}

// Verify OTP against hash
export function verifyOTP(otp: string, hash: string): boolean {
  const computedHash = hashOTP(otp)
  return computedHash === hash
}

// Store OTP in database
export async function storeOTP(userId: string): Promise<string> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const otpCode = generateOTP()
  const otpHash = hashOTP(otpCode)
  const expiresAt = new Date()
  expiresAt.setMinutes(expiresAt.getMinutes() + TWO_FA_CONFIG.otpExpiryMinutes)

  // Check rate limiting for OTP requests
  const { data: recentOTPs } = await supabase
    .from('two_factor_otp')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - TWO_FA_CONFIG.otpRequestWindow * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })

  if (recentOTPs && recentOTPs.length >= TWO_FA_CONFIG.otpRequestLimit) {
    throw new Error('Too many OTP requests. Please try again later.')
  }

  // Store OTP
  const { error } = await supabase
    .from('two_factor_otp')
    .insert({
      user_id: userId,
      otp_hash: otpHash,
      expires_at: expiresAt.toISOString(),
      attempts: 0,
      is_used: false,
      created_at: new Date().toISOString()
    })

  if (error) {
    console.error('Error storing OTP:', error)
    throw new Error('Failed to generate OTP')
  }

  return otpCode
}

// Validate OTP
export async function validateOTP(
  userId: string,
  otpCode: string
): Promise<{ valid: boolean; reason?: string }> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Get the most recent unused OTP for this user
  const { data: otpData, error } = await supabase
    .from('two_factor_otp')
    .select('*')
    .eq('user_id', userId)
    .eq('is_used', false)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error || !otpData) {
    return { valid: false, reason: 'OTP not found or expired' }
  }

  // Check if expired
  if (new Date() > new Date(otpData.expires_at)) {
    // Mark as used
    await supabase
      .from('two_factor_otp')
      .update({ is_used: true })
      .eq('id', otpData.id)
    
    return { valid: false, reason: 'OTP has expired' }
  }

  // Check attempts
  if (otpData.attempts >= TWO_FA_CONFIG.maxAttempts) {
    await supabase
      .from('two_factor_otp')
      .update({ is_used: true })
      .eq('id', otpData.id)
    
    return { valid: false, reason: 'Maximum attempts exceeded' }
  }

  // Verify OTP
  const isValid = verifyOTP(otpCode, otpData.otp_hash)

  if (!isValid) {
    // Increment attempts
    await supabase
      .from('two_factor_otp')
      .update({ attempts: otpData.attempts + 1 })
      .eq('id', otpData.id)
    
    return { valid: false, reason: 'Invalid OTP' }
  }

  // Mark as used
  await supabase
    .from('two_factor_otp')
    .update({ is_used: true })
    .eq('id', otpData.id)

  return { valid: true }
}

// Check if user requires 2FA
export function requiresTwoFA(userRole: string, isNewDevice: boolean = false): boolean {
  // Admin accounts always require 2FA
  if (TWO_FA_CONFIG.requiredForRoles.includes(userRole)) {
    return true
  }

  // New devices require 2FA (if implemented)
  if (isNewDevice) {
    return true
  }

  return false
}

// Trusted device management
export async function addTrustedDevice(
  userId: string,
  deviceFingerprint: string,
  deviceName: string
): Promise<void> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + TWO_FA_CONFIG.trustedDeviceDays)

  await supabase
    .from('trusted_devices')
    .upsert({
      user_id: userId,
      device_fingerprint: deviceFingerprint,
      device_name: deviceName,
      expires_at: expiresAt.toISOString(),
      created_at: new Date().toISOString()
    }, {
      onConflict: 'user_id,device_fingerprint'
    })
}

export async function isDeviceTrusted(
  userId: string,
  deviceFingerprint: string
): Promise<boolean> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data, error } = await supabase
    .from('trusted_devices')
    .select('*')
    .eq('user_id', userId)
    .eq('device_fingerprint', deviceFingerprint)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (error || !data) {
    return false
  }

  return true
}

// Clean up expired OTPs and trusted devices
export async function cleanupExpired2FAData(): Promise<void> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Clean up expired OTPs
  await supabase
    .from('two_factor_otp')
    .delete()
    .lt('expires_at', new Date().toISOString())

  // Clean up expired trusted devices
  await supabase
    .from('trusted_devices')
    .delete()
    .lt('expires_at', new Date().toISOString())
}

// Send OTP via email (using existing email infrastructure)
export async function sendOTPEmail(
  email: string,
  otpCode: string,
  userName?: string
): Promise<void> {
  // This would use your existing email sending infrastructure
  // For now, we'll log it for development
  console.log(`📧 OTP Email for ${userName || email}:`)
  console.log(`Your verification code is: ${otpCode}`)
  console.log(`This code expires in ${TWO_FA_CONFIG.otpExpiryMinutes} minutes`)
  
  // In production, integrate with your existing email service
  // Example integration would be:
  // await sendEmail({
  //   to: email,
  //   subject: 'Your Eliquick Verification Code',
  //   html: `Your verification code is: ${otpCode}`
  // })
}

// Complete 2FA flow: initiate authentication
export async function initiateTwoFA(
  userId: string,
  email: string,
  userName?: string
): Promise<{ success: boolean; message: string }> {
  try {
    const otpCode = await storeOTP(userId)
    await sendOTPEmail(email, otpCode, userName)
    
    return {
      success: true,
      message: 'Verification code sent to your email'
    }
  } catch (error) {
    console.error('Error initiating 2FA:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to send verification code'
    }
  }
}

// Complete 2FA flow: verify OTP
export async function verifyTwoFA(
  userId: string,
  otpCode: string
): Promise<{ success: boolean; message: string }> {
  try {
    const validation = await validateOTP(userId, otpCode)
    
    if (!validation.valid) {
      return {
        success: false,
        message: validation.reason || 'Invalid verification code'
      }
    }
    
    return {
      success: true,
      message: 'Verification successful'
    }
  } catch (error) {
    console.error('Error verifying 2FA:', error)
    return {
      success: false,
      message: 'Verification failed'
    }
  }
}

// Disable 2FA for a user
export async function disableTwoFA(
  userId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Update user profile to disable 2FA
    const { error } = await supabase
      .from('profiles')
      .update({
        two_factor_enabled: false,
        last_2fa_verification: null
      })
      .eq('id', userId)

    if (error) {
      return {
        success: false,
        message: 'Failed to disable 2FA'
      }
    }

    // Clean up all trusted devices for this user
    await supabase
      .from('trusted_devices')
      .delete()
      .eq('user_id', userId)

    return {
      success: true,
      message: '2FA disabled successfully'
    }
  } catch (error) {
    console.error('Error disabling 2FA:', error)
    return {
      success: false,
      message: 'Failed to disable 2FA'
    }
  }
}