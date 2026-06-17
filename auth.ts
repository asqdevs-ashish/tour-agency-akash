import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limiter"

interface AdminUser {
  id: string
  name: string
  email: string
  password: string
  role: string
}

// Read admin credentials from environment variables
// Format for .env:
// ADMIN1_EMAIL=admin@indiatours.com
// ADMIN1_PASSWORD=admin123
// ADMIN1_NAME=Admin
// ADMIN2_EMAIL=superadmin@indiatours.com
// ADMIN2_PASSWORD=super123
// ADMIN2_NAME=Super Admin
function getAdminUsers(): AdminUser[] {
  const admins: AdminUser[] = []

  const admin1Email = process.env.ADMIN1_EMAIL
  const admin1Password = process.env.ADMIN1_PASSWORD
  const admin1Name = process.env.ADMIN1_NAME

  if (admin1Email && admin1Password) {
    admins.push({
      id: "1",
      name: admin1Name || "Admin",
      email: admin1Email,
      password: admin1Password,
      role: "admin",
    })
  }

  const admin2Email = process.env.ADMIN2_EMAIL
  const admin2Password = process.env.ADMIN2_PASSWORD
  const admin2Name = process.env.ADMIN2_NAME

  if (admin2Email && admin2Password) {
    admins.push({
      id: "2",
      name: admin2Name || "Super Admin",
      email: admin2Email,
      password: admin2Password,
      role: "admin",
    })
  }

  // Fallback defaults if no env vars set
  if (admins.length === 0) {
    admins.push({
      id: "1",
      name: "Admin",
      email: "admin@indiatours.com",
      password: "admin123",
      role: "admin",
    })
  }

  return admins
}

// Password reset tokens (in production, use database)
const resetTokens = new Map<string, { email: string; expires: number }>()

export function generateResetToken(email: string): string {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  resetTokens.set(token, {
    email,
    expires: Date.now() + 30 * 60 * 1000, // 30 minutes
  })
  return token
}

export function verifyResetToken(token: string): string | null {
  const entry = resetTokens.get(token)
  if (!entry || Date.now() > entry.expires) {
    resetTokens.delete(token)
    return null
  }
  return entry.email
}

export function consumeResetToken(token: string): boolean {
  return resetTokens.delete(token)
}

export function resetAdminPassword(_newPassword: string): void {
  // Password management is done via .env file now
  // Update ADMIN1_PASSWORD or ADMIN2_PASSWORD in your .env file
  console.warn("Password change requested via API. Update .env file to change credentials.")
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || '',
      clientSecret: process.env.AUTH_GOOGLE_SECRET || '',
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string
        const password = credentials?.password as string

        if (!email || !password) {
          throw new Error("Email and password are required.")
        }

        // Rate limiting by email + IP combination
        const identifier = email.toLowerCase().trim()
        const rateCheck = checkRateLimit(identifier)

        if (!rateCheck.allowed) {
          throw new Error(`LOCKED:${rateCheck.error || "Too many attempts. Please try again later."}`)
        }

        // Check against all admin accounts
        const admins = getAdminUsers()
        const matchedAdmin = admins.find(
          (a) => a.email.toLowerCase() === email.toLowerCase().trim() && a.password === password
        )

        if (matchedAdmin) {
          // Reset rate limit on successful login
          resetRateLimit(identifier)
          return {
            id: matchedAdmin.id,
            name: matchedAdmin.name,
            email: matchedAdmin.email,
            role: matchedAdmin.role,
          }
        }

        // Failed login - rate limit already incremented
        throw new Error(`INVALID:${rateCheck.remaining}`)
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt: ({ token, user, account }) => {
      if (user) {
        token.role = (user as any).role || 'admin'
        token.id = user.id
      }
      if (account?.provider === 'google') {
        token.role = 'admin'
      }
      return token
    },
    session: ({ session, token }) => {
      if (session.user) {
        ;(session.user as any).role = token.role
        ;(session.user as any).id = token.id
      }
      return session
    },
    signIn: async ({ account, profile }) => {
      // For Google auth, allow sign-in if the email domain is allowed
      // or if the email matches an admin email
      if (account?.provider === 'google') {
        const email = profile?.email as string | undefined
        if (!email) return false

        // Check against admin emails from env
        const adminEmails = [
          process.env.ADMIN1_EMAIL,
          process.env.ADMIN2_EMAIL,
          process.env.ADMIN_EMAIL,
        ].filter(Boolean).map(e => e?.toLowerCase())

        // Allow if email is in admin list or domain is whitelisted
        const allowedDomain = process.env.GOOGLE_AUTH_ALLOWED_DOMAIN
        if (adminEmails.includes(email.toLowerCase())) return true
        if (allowedDomain && email.endsWith(`@${allowedDomain}`)) return true

        // Fallback: allow all @gmail.com (for demo)
        if (email.endsWith('@gmail.com')) return true

        return false
      }
      return true
    },
  },
})
