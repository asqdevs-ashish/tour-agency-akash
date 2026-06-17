import { NextRequest, NextResponse } from 'next/server'
import { createOTP } from '@/lib/otp'
import { sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()
    const result = createOTP(normalizedEmail)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 429 })
    }

    // Get the OTP code for inclusion in the email
    // In production, use a different method — for dev, we read from the store
    const { getOTPCodeForTesting } = await import('@/lib/otp')
    const otpCode = getOTPCodeForTesting(normalizedEmail)

    // Send OTP via email
    const emailResult = await sendEmail({
      to: normalizedEmail,
      subject: 'Your OTP Verification Code',
      html: buildOTPEmailHtml(otpCode || '------', result.expiresIn),
    })

    if (!emailResult.success) {
      // Email failed but OTP was created — still return success
      // In production, might want to return the error
      console.warn('[OTP] Email send failed:', emailResult.error)
    }

    // For development, include the code in response so users can test
    const isDev = process.env.NODE_ENV !== 'production'

    return NextResponse.json({
      success: true,
      message: 'OTP code sent to your email.',
      expiresIn: result.expiresIn,
      ...(isDev && { _devCode: otpCode }),
    })
  } catch (error) {
    console.error('[OTP Send] Error:', error)
    return NextResponse.json(
      { success: false, error: 'An error occurred while sending the OTP.' },
      { status: 500 }
    )
  }
}

function buildOTPEmailHtml(otpCode: string, expiresIn: number): string {
  const minutes = Math.floor(expiresIn / 60)
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 0;">
  <div style="max-width: 480px; margin: 20px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #f97316, #d97706); padding: 32px; text-align: center;">
      <div style="font-size: 48px; margin-bottom: 8px;">🔐</div>
      <h1 style="color: #fff; margin: 0; font-size: 20px;">Email Verification</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 13px;">Use the code below to verify your email address</p>
    </div>
    <div style="padding: 32px; text-align: center;">
      <p style="font-size: 14px; color: #374151; margin-bottom: 20px;">Your verification code is:</p>
      <div style="background: #fef3c7; border: 2px solid #f59e0b; border-radius: 12px; padding: 16px; display: inline-block; margin: 0 auto;">
        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #d97706; font-family: monospace;">${otpCode}</span>
      </div>
      <p style="font-size: 13px; color: #6b7280; margin-top: 20px;">
        This code will expire in <strong>${minutes} minute(s)</strong>.
      </p>
      <p style="font-size: 12px; color: #9ca3af; margin-top: 16px;">
        If you didn't request this code, you can safely ignore this email.
      </p>
    </div>
    <div style="padding: 16px 32px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 11px; color: #9ca3af;">
      India Tours — Email Verification
    </div>
  </div>
</body>
</html>`
}
