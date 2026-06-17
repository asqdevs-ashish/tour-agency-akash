/**
 * OTP (One-Time Password) utility for email verification.
 * Stores OTP codes in memory with expiry and rate limiting.
 * In production, use a database or Redis instead.
 */

interface OTPEntry {
  code: string
  email: string
  expiresAt: number
  attempts: number
  maxAttempts: number
}

const otpStore = new Map<string, OTPEntry>()

const OTP_LENGTH = 6
const OTP_EXPIRY_MS = 10 * 60 * 1000 // 10 minutes
const MAX_ATTEMPTS = 5
const RESEND_COOLDOWN_MS = 60 * 1000 // 1 minute

/**
 * Generate a cryptographically-inspired random OTP code.
 * Uses Math.random() — in production, use crypto.randomInt().
 */
function generateOTPCode(): string {
  let code = ''
  for (let i = 0; i < OTP_LENGTH; i++) {
    code += Math.floor(Math.random() * 10).toString()
  }
  return code
}

/**
 * Create a storage key for an email address.
 */
function makeKey(email: string): string {
  return `otp:${email.toLowerCase().trim()}`
}

/**
 * Send an OTP code to the given email address.
 * Generates a new code, stores it, and returns success info.
 * 
 * @returns { success: true, expiresIn: number } | { success: false, error: string }
 */
export function createOTP(email: string): { success: true; expiresIn: number } | { success: false; error: string } {
  const normalizedEmail = email.toLowerCase().trim()
  const key = makeKey(normalizedEmail)

  // Check cooldown for resending
  const existing = otpStore.get(key)
  if (existing) {
    const timeSinceCreation = Date.now() - (existing.expiresAt - OTP_EXPIRY_MS)
    if (timeSinceCreation < RESEND_COOLDOWN_MS && existing.expiresAt > Date.now()) {
      const remainingSeconds = Math.ceil((RESEND_COOLDOWN_MS - timeSinceCreation) / 1000)
      return {
        success: false,
        error: `Please wait ${remainingSeconds} second(s) before requesting a new code.`,
      }
    }
  }

  const code = generateOTPCode()
  otpStore.set(key, {
    code,
    email: normalizedEmail,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
  })

  return { success: true, expiresIn: OTP_EXPIRY_MS / 1000 }
}

/**
 * Verify an OTP code for the given email.
 * 
 * @returns { success: true } | { success: false, error: string }
 */
export function verifyOTP(email: string, code: string): { success: true } | { success: false; error: string } {
  const normalizedEmail = email.toLowerCase().trim()
  const key = makeKey(normalizedEmail)
  const entry = otpStore.get(key)

  if (!entry) {
    return { success: false, error: 'No OTP code requested. Please request a code first.' }
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key)
    return { success: false, error: 'OTP code has expired. Please request a new code.' }
  }

  if (entry.attempts >= entry.maxAttempts) {
    otpStore.delete(key)
    return { success: false, error: 'Too many failed attempts. Please request a new code.' }
  }

  entry.attempts++

  if (entry.code !== code.trim()) {
    const remaining = entry.maxAttempts - entry.attempts
    if (remaining <= 0) {
      otpStore.delete(key)
      return { success: false, error: 'Too many failed attempts. Please request a new code.' }
    }
    return {
      success: false,
      error: `Invalid code. ${remaining} attempt(s) remaining.`,
    }
  }

  // Success — remove the entry so it can't be reused
  otpStore.delete(key)
  return { success: true }
}

/**
 * Get the OTP code for testing purposes (dev only).
 * NEVER expose this in production.
 */
export function getOTPCodeForTesting(email: string): string | null {
  if (process.env.NODE_ENV === 'production') return null
  const entry = otpStore.get(makeKey(email))
  return entry?.code ?? null
}

/**
 * Clean up expired OTP entries periodically.
 */
export function cleanupExpiredOTPs(): void {
  const now = Date.now()
  for (const [key, entry] of otpStore.entries()) {
    if (now > entry.expiresAt) {
      otpStore.delete(key)
    }
  }
}

// Run cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupExpiredOTPs, 5 * 60 * 1000)
}
