import { NextRequest, NextResponse } from "next/server"
import { generateResetToken, verifyResetToken, consumeResetToken, resetAdminPassword } from "@/auth"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, email, token, newPassword } = body

    // Request password reset - generate token
    if (action === "request") {
      if (!email || typeof email !== "string") {
        return NextResponse.json({ error: "Email is required" }, { status: 400 })
      }

      // In production, send email with reset link
      // For demo, return the token directly so user can test
      const resetToken = generateResetToken(email.toLowerCase().trim())

      // In a real app, send email here. For demo, return token.
      return NextResponse.json({
        success: true,
        message: "Password reset link sent to your email.",
        // Only in demo - in production NEVER return the token!
        _demoToken: resetToken,
      })
    }

    // Reset password with token
    if (action === "reset") {
      if (!token || !newPassword) {
        return NextResponse.json({ error: "Token and new password are required" }, { status: 400 })
      }

      if (newPassword.length < 6) {
        return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
      }

      const email = verifyResetToken(token)
      if (!email) {
        return NextResponse.json({ error: "Invalid or expired reset token" }, { status: 400 })
      }

      // Reset the password
      resetAdminPassword(newPassword)
      consumeResetToken(token)

      return NextResponse.json({
        success: true,
        message: "Password reset successful. You can now login with your new password.",
      })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch {
    return NextResponse.json({ error: "An error occurred" }, { status: 500 })
  }
}
