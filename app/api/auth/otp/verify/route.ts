import { NextRequest, NextResponse } from 'next/server'
import { verifyOTP } from '@/lib/otp'

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 })
    }

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ success: false, error: 'Verification code is required' }, { status: 400 })
    }

    const result = verifyOTP(email, code)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully.',
      verified: true,
    })
  } catch (error) {
    console.error('[OTP Verify] Error:', error)
    return NextResponse.json(
      { success: false, error: 'An error occurred while verifying the OTP.' },
      { status: 500 }
    )
  }
}
