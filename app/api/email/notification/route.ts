import { NextRequest, NextResponse } from 'next/server'
import {
  sendEmail,
  buildAdminAlertHtml,
  buildGuestConfirmationHtml,
} from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      type, // 'admin_alert' | 'guest_confirmation' | 'both'
      adminEmail,
      guestEmail,
      bookingRef,
      tourName,
      duration,
      travelers,
      destinations,
      style,
      accommodation,
      activities,
      estimatedPrice,
      currency,
      submittedAt,
    } = body

    if (!bookingRef) {
      return NextResponse.json(
        { success: false, error: 'bookingRef is required' },
        { status: 400 }
      )
    }

    const results: { admin?: { success: boolean; error?: string }; guest?: { success: boolean; error?: string } } = {}

    // Send admin alert
    if (type === 'admin_alert' || type === 'both') {
      const adminTo = adminEmail || process.env.ADMIN_EMAIL || 'admin@travelakash.com'
      if (adminTo) {
        results.admin = await sendEmail({
          to: adminTo,
          subject: `🆕 New Custom Tour — ${tourName || 'Unnamed Tour'} (${bookingRef})`,
          html: buildAdminAlertHtml({
            bookingRef,
            tourName: tourName || 'Custom Tour',
            duration,
            travelers,
            destinations: destinations || 'Not specified',
            style: style || 'Not specified',
            accommodation: accommodation || 'Not specified',
            activities: activities || 'None',
            estimatedPrice,
            currency: currency || 'USD',
            submittedAt: submittedAt || new Date().toISOString(),
          }),
        })
      }
    }

    // Send guest confirmation
    if (type === 'guest_confirmation' || type === 'both') {
      if (guestEmail) {
        results.guest = await sendEmail({
          to: guestEmail,
          subject: `🎉 Your Custom Tour Plan is Ready — ${bookingRef}`,
          html: buildGuestConfirmationHtml({
            bookingRef,
            duration,
            travelers,
            destinations: destinations || 'Not specified',
            style: style || 'Not specified',
            estimatedPrice,
            currency: currency || 'USD',
          }),
        })
      } else {
        results.guest = { success: false, error: 'No guest email provided' }
      }
    }

    // If no email was configured, return a clear message
    if (!process.env.ELASTICEMAIL_API_KEY) {
      return NextResponse.json({
        success: false,
        error: 'ELASTICEMAIL_API_KEY not configured',
        message: 'Email service is not configured. Set ELASTICEMAIL_API_KEY in your .env.local file.',
        results,
      }, { status: 200 }) // Return 200 so the UI doesn't break
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('[Email API] Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}
