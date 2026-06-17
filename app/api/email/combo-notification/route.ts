import { NextRequest, NextResponse } from 'next/server'
import {
  sendEmail,
  buildComboAdminAlertHtml,
  buildComboGuestConfirmationHtml,
} from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      bookingRef,
      tours,
      totalAmount,
      discountAmount,
      finalAmount,
      email,
      accommodation,
      submittedAt,
    } = body

    if (!bookingRef || !tours || !Array.isArray(tours)) {
      return NextResponse.json(
        { success: false, error: 'bookingRef and tours are required' },
        { status: 400 }
      )
    }

    const results: { admin?: { success: boolean; error?: string }; guest?: { success: boolean; error?: string } } = {}

    // Send admin alert
    const adminTo = process.env.ADMIN_EMAIL || 'admin@travelakash.com'
    if (adminTo) {
      results.admin = await sendEmail({
        to: adminTo,
        subject: `🎁 New Combo Booking — ${tours.length} tours (${bookingRef})`,
        html: buildComboAdminAlertHtml({
          bookingRef,
          tours: tours.map((t: any) => ({
            title: t.title || 'Unknown Tour',
            destination: t.destination || 'Unknown',
            date: t.date || 'TBD',
            travelers: t.travelers || 1,
            price: t.price || 0,
          })),
          totalAmount: totalAmount || 0,
          discountAmount: discountAmount || 0,
          finalAmount: finalAmount || 0,
          email: email || 'Not provided',
          accommodation: accommodation || 'standard',
          submittedAt: submittedAt || new Date().toISOString(),
        }),
      })
    }

    // Send guest confirmation
    if (email) {
      results.guest = await sendEmail({
        to: email,
        subject: `🎉 Your Multi-City Package is Ready — ${bookingRef}`,
        html: buildComboGuestConfirmationHtml({
          bookingRef,
          tours: tours.map((t: any) => ({
            title: t.title || 'Unknown Tour',
            destination: t.destination || 'Unknown',
            date: t.date || 'TBD',
          })),
          totalAmount: totalAmount || 0,
          finalAmount: finalAmount || 0,
          discountAmount: discountAmount || 0,
        }),
      })
    } else {
      results.guest = { success: false, error: 'No guest email provided' }
    }

    // If no email was configured, return a clear message
    if (!process.env.ELASTICEMAIL_API_KEY) {
      return NextResponse.json({
        success: false,
        error: 'ELASTICEMAIL_API_KEY not configured',
        message: 'Email service is not configured. Set ELASTICEMAIL_API_KEY in your .env.local file.',
        results,
      }, { status: 200 })
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('[Combo Email API] Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}
