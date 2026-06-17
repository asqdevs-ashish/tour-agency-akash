interface RateLimitEntry {
  count: number
  firstAttempt: number
  lockedUntil: number | null
}

const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000 // 15 minutes lockout

const store = new Map<string, RateLimitEntry>()

// Clean up old entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of store.entries()) {
      if (now - entry.firstAttempt > WINDOW_MS && !entry.lockedUntil) {
        store.delete(key)
      } else if (entry.lockedUntil && now > entry.lockedUntil) {
        // Clean up expired lockouts too
        store.delete(key)
      }
    }
  }, 5 * 60 * 1000)
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  lockedUntil: number | null
  error?: string
}

export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now()
  const entry = store.get(identifier)

  if (!entry) {
    store.set(identifier, { count: 1, firstAttempt: now, lockedUntil: null })
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, lockedUntil: null }
  }

  // Check if currently locked
  if (entry.lockedUntil && now < entry.lockedUntil) {
    const remainingMinutes = Math.ceil((entry.lockedUntil - now) / 60000)
    return {
      allowed: false,
      remaining: 0,
      lockedUntil: entry.lockedUntil,
      error: `Account temporarily locked. Try again in ${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''}.`,
    }
  }

  // Reset if window expired
  if (now - entry.firstAttempt > WINDOW_MS) {
    store.set(identifier, { count: 1, firstAttempt: now, lockedUntil: null })
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, lockedUntil: null }
  }

  // Increment counter
  entry.count += 1

  // Lock if exceeded max attempts
  if (entry.count >= MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS
    return {
      allowed: false,
      remaining: 0,
      lockedUntil: entry.lockedUntil,
      error: 'Account temporarily locked due to too many failed attempts. Try again in 15 minutes.',
    }
  }

  return {
    allowed: true,
    remaining: MAX_ATTEMPTS - entry.count,
    lockedUntil: null,
  }
}

export function resetRateLimit(identifier: string): void {
  store.delete(identifier)
}
