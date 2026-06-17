/**
 * Email utility for sending notifications.
 * Uses Elastic Email API (https://elasticemail.com)
 * 
 * To configure:
 * 1. Sign up at https://elasticemail.com
 * 2. Create an API key
 * 3. Add ELASTICEMAIL_API_KEY to your .env.local file
 */

const ELASTICEMAIL_API_URL = 'https://api.elasticemail.com/v2'

export interface EmailPayload {
  to: string
  subject: string
  html: string
  from?: string
  fromName?: string
}

/**
 * Send an email using Elastic Email API.
 * Returns { success: true } on success, or { success: false, error: string } on failure.
 */
export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
  const apiKey = process.env.ELASTICEMAIL_API_KEY

  if (!apiKey) {
    console.warn('[Email] ELASTICEMAIL_API_KEY not configured. Email not sent.')
    return { success: false, error: 'ELASTICEMAIL_API_KEY not configured' }
  }

  try {
    const formData = new URLSearchParams()
    formData.append('apikey', apiKey)
    formData.append('subject', payload.subject)
    formData.append('from', payload.from || 'noreply@travelakash.com')
    formData.append('fromName', payload.fromName || 'Travel Akash')
    formData.append('to', payload.to)
    formData.append('bodyHtml', payload.html)
    formData.append('isTransactional', 'true')

    const response = await fetch(`${ELASTICEMAIL_API_URL}/email/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      return { success: false, error: data.error || `HTTP ${response.status}` }
    }

    return { success: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, error: message }
  }
}

/**
 * Generate the HTML content for an admin alert email when a custom tour is submitted.
 */
export function buildAdminAlertHtml(data: {
  bookingRef: string
  tourName: string
  duration: number
  travelers: number
  destinations: string
  style: string
  accommodation: string
  activities: string
  estimatedPrice: number
  currency: string
  submittedAt: string
}): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 20px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #f97316, #d97706); padding: 32px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 24px;">New Custom Tour Request</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">A traveler has submitted a custom tour plan</p>
    </div>
    <div style="text-align: center; margin: 24px 0 0;">
      <span style="background: #fef3c7; color: #d97706; padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 600;">
        Ref: ${data.bookingRef}
      </span>
    </div>
    <div style="padding: 24px 32px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 10px 0; color: #6b7280;">Tour Name</td><td style="padding: 10px 0; font-weight: 600; text-align: right;">${data.tourName}</td></tr>
        <tr style="background: #f9fafb;"><td style="padding: 10px 0; color: #6b7280;">Duration</td><td style="padding: 10px 0; font-weight: 600; text-align: right;">${data.duration} days</td></tr>
        <tr><td style="padding: 10px 0; color: #6b7280;">Travelers</td><td style="padding: 10px 0; font-weight: 600; text-align: right;">${data.travelers} traveler${data.travelers > 1 ? 's' : ''}</td></tr>
        <tr style="background: #f9fafb;"><td style="padding: 10px 0; color: #6b7280;">Destinations</td><td style="padding: 10px 0; font-weight: 600; text-align: right;">${data.destinations}</td></tr>
        <tr><td style="padding: 10px 0; color: #6b7280;">Travel Style</td><td style="padding: 10px 0; font-weight: 600; text-align: right; text-transform: capitalize;">${data.style}</td></tr>
        <tr style="background: #f9fafb;"><td style="padding: 10px 0; color: #6b7280;">Accommodation</td><td style="padding: 10px 0; font-weight: 600; text-align: right;">${data.accommodation}</td></tr>
        <tr><td style="padding: 10px 0; color: #6b7280;">Activities</td><td style="padding: 10px 0; font-weight: 600; text-align: right;">${data.activities || 'None selected'}</td></tr>
        <tr style="background: #f9fafb;"><td style="padding: 10px 0; color: #6b7280;">Estimated Price</td><td style="padding: 10px 0; font-weight: 700; text-align: right; color: #f97316; font-size: 16px;">${data.currency}${data.estimatedPrice.toLocaleString()}</td></tr>
        <tr><td style="padding: 10px 0; color: #6b7280;">Submitted At</td><td style="padding: 10px 0; font-weight: 600; text-align: right; font-size: 13px;">${data.submittedAt}</td></tr>
      </table>
    </div>
    <div style="padding: 0 32px 32px; text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/bookings"
         style="display: inline-block; background: #f97316; color: #fff; padding: 12px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px;">
        View in Admin Dashboard
      </a>
    </div>
    <div style="padding: 16px 32px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #9ca3af;">
      Travel Akash &mdash; Custom Tour Notification
    </div>
  </div>
</body>
</html>`
}

/**
 * Generate the HTML content for a guest confirmation email.
 */
export function buildGuestConfirmationHtml(data: {
  bookingRef: string
  duration: number
  travelers: number
  destinations: string
  style: string
  estimatedPrice: number
  currency: string
}): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 20px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #059669, #10b981); padding: 32px; text-align: center;">
      <div style="font-size: 48px; margin-bottom: 8px;">🎉</div>
      <h1 style="color: #fff; margin: 0; font-size: 24px;">Your Tour Plan is Ready!</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">Thank you for building your custom tour with Travel Akash</p>
    </div>
    <div style="padding: 32px;">
      <p style="font-size: 15px; color: #374151; line-height: 1.6;">Hi there!</p>
      <p style="font-size: 15px; color: #374151; line-height: 1.6;">
        We&apos;ve received your custom tour request. Our team will review it and get back to you shortly.
      </p>
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <h3 style="margin: 0 0 12px; font-size: 15px; color: #059669;">Tour Summary</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #6b7280;">Reference</td><td style="padding: 6px 0; font-weight: 600; text-align: right; font-family: monospace;">${data.bookingRef}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Duration</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${data.duration} days</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Travelers</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${data.travelers}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Destinations</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${data.destinations}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Style</td><td style="padding: 6px 0; font-weight: 600; text-align: right; text-transform: capitalize;">${data.style}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Est. Price</td><td style="padding: 6px 0; font-weight: 700; text-align: right; color: #059669; font-size: 16px;">${data.currency}${data.estimatedPrice.toLocaleString()}</td></tr>
        </table>
      </div>
      <div style="background: #fefce8; border: 1px solid #fde68a; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0; font-size: 13px; color: #92400e;">
          <strong>What&apos;s next?</strong><br>
          Our travel experts will review your preferences within 24 hours and reach out with a personalized itinerary.
        </p>
      </div>
    </div>
    <div style="padding: 20px 32px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #9ca3af;">
      <p style="margin: 0 0 4px;">Travel Akash &mdash; India&apos;s Premier Tour Operator</p>
      <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>`
}

/**
 * Generate the HTML content for an admin alert for combo/multi-city bookings.
 */
export function buildComboAdminAlertHtml(data: {
  bookingRef: string
  tours: Array<{ title: string; destination: string; date: string; travelers: number; price: number }>
  totalAmount: number
  discountAmount: number
  finalAmount: number
  email: string
  accommodation: string
  submittedAt: string
}): string {
  const tourRows = data.tours.map((t, i) =>
    `<tr${i % 2 === 1 ? ' style="background: #f9fafb;"' : ''}>
      <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">${i + 1}. ${t.title}</td>
      <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">${t.destination.split(',')[0]}</td>
      <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">${t.date}</td>
      <td style="padding: 8px 0; font-weight: 600; text-align: right; font-size: 13px;">$${(t.price * t.travelers).toLocaleString()}</td>
    </tr>`
  ).join('')

  const discountPct = data.totalAmount > 0 ? Math.round((data.discountAmount / data.totalAmount) * 100) : 0

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 20px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #7c3aed, #f97316); padding: 32px; text-align: center;">
      <div style="font-size: 40px; margin-bottom: 8px;">🎁</div>
      <h1 style="color: #fff; margin: 0; font-size: 22px;">New Combo Booking!</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">A multi-city package has been created</p>
    </div>
    <div style="text-align: center; margin: 24px 0 0;">
      <span style="background: #ede9fe; color: #7c3aed; padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 600;">
        Ref: ${data.bookingRef}
      </span>
    </div>
    <div style="padding: 24px 32px;">
      <p style="font-size: 13px; color: #374151; margin: 0 0 16px;">
        A new multi-city booking was created by <strong>${data.email}</strong>
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <thead>
          <tr style="border-bottom: 2px solid #e5e7eb;">
            <th style="padding: 8px 0; text-align: left; font-size: 11px; color: #6b7280; text-transform: uppercase;">Tour</th>
            <th style="padding: 8px 0; text-align: left; font-size: 11px; color: #6b7280; text-transform: uppercase;">City</th>
            <th style="padding: 8px 0; text-align: left; font-size: 11px; color: #6b7280; text-transform: uppercase;">Date</th>
            <th style="padding: 8px 0; text-align: right; font-size: 11px; color: #6b7280; text-transform: uppercase;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${tourRows}
        </tbody>
        <tfoot>
          <tr style="border-top: 2px solid #e5e7eb;">
            <td colspan="3" style="padding: 10px 0; font-size: 14px; color: #6b7280;">Subtotal</td>
            <td style="padding: 10px 0; font-weight: 600; text-align: right;">$${data.totalAmount.toLocaleString()}</td>
          </tr>
          ${discountPct > 0 ? `<tr>
            <td colspan="3" style="padding: 6px 0; font-size: 14px; color: #059669;">Combo Discount (${discountPct}%)</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right; color: #059669;">-$${data.discountAmount.toLocaleString()}</td>
          </tr>` : ''}
          <tr>
            <td colspan="3" style="padding: 10px 0; font-size: 16px; font-weight: 700;">Total</td>
            <td style="padding: 10px 0; font-size: 18px; font-weight: 700; text-align: right; color: #7c3aed;">$${data.finalAmount.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>
      <p style="font-size: 13px; color: #6b7280; margin: 16px 0 0;">
        Accommodation: <strong style="text-transform: capitalize;">${data.accommodation}</strong>
      </p>
    </div>
    <div style="padding: 0 32px 32px; text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/combos"
         style="display: inline-block; background: #7c3aed; color: #fff; padding: 12px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px;">
        View in Admin Panel
      </a>
    </div>
    <div style="padding: 16px 32px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #9ca3af;">
      India Tours &mdash; Combo Booking Notification
    </div>
  </div>
</body>
</html>`
}

/**
 * Generate the HTML content for a guest confirmation email for combo bookings.
 */
export function buildComboGuestConfirmationHtml(data: {
  bookingRef: string
  tours: Array<{ title: string; destination: string; date: string }>
  totalAmount: number
  finalAmount: number
  discountAmount: number
}): string {
  const discountPct = data.totalAmount > 0 ? Math.round((data.discountAmount / data.totalAmount) * 100) : 0
  const cities = [...new Set(data.tours.map(t => t.destination.split(',')[0].trim()))]
  const days = data.tours.map(t => new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })).join(' - ')

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 20px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #7c3aed, #f97316); padding: 32px; text-align: center;">
      <div style="font-size: 40px; margin-bottom: 8px;">🎉</div>
      <h1 style="color: #fff; margin: 0; font-size: 22px;">Your Multi-City Package!</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">${cities.join(' &bull; ')}</p>
    </div>
    <div style="padding: 32px;">
      <p style="font-size: 15px; color: #374151; line-height: 1.6;">Your multi-city tour package has been created!</p>
      <div style="background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <h3 style="margin: 0 0 12px; font-size: 15px; color: #7c3aed;">Package Summary</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #6b7280;">Reference</td><td style="padding: 6px 0; font-weight: 600; text-align: right; font-family: monospace;">${data.bookingRef}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Cities</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${cities.join(', ')}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Dates</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${days}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Tours</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${data.tours.length}</td></tr>
          ${discountPct > 0 ? `<tr><td style="padding: 6px 0; color: #059669;">Combo Savings</td><td style="padding: 6px 0; font-weight: 600; text-align: right; color: #059669;">${discountPct}% (Save $${data.discountAmount.toLocaleString()})</td></tr>` : ''}
          <tr style="border-top: 2px solid #e5e7eb;"><td style="padding: 10px 0; font-weight: 700; font-size: 16px;">Total</td><td style="padding: 10px 0; font-weight: 700; text-align: right; font-size: 18px; color: #7c3aed;">$${data.finalAmount.toLocaleString()}</td></tr>
        </table>
      </div>
      <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0; font-size: 13px; color: #92400e;">
          <strong>Complete your booking!</strong><br>
          Our team will contact you within 24 hours to finalize your multi-city package. You can also reach us on WhatsApp for faster processing.
        </p>
      </div>
    </div>
    <div style="padding: 20px 32px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #9ca3af;">
      <p style="margin: 0 0 4px;">India Tours &mdash; Premium Travel Experiences</p>
      <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>`
}
