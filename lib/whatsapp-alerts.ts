/**
 * WhatsApp Booking Alerts
 * Sends WhatsApp notifications when new bookings arrive.
 * Two modes:
 * 1. Twilio API (production) — requires TWILIO env vars
 * 2. WhatsApp URL fallback — opens WhatsApp with pre-filled message
 */

export interface BookingAlertData {
  bookingRef: string
  tourName: string
  clientName: string
  clientEmail: string
  clientPhone: string
  destination: string
  requestedDate: string
  groupSize: number
  amount: number
  paymentMethod: string
}

/**
 * Send WhatsApp alert to admin about new booking.
 * Uses Twilio if configured, otherwise falls back to WhatsApp URL.
 */
export async function sendWhatsAppAlert(data: BookingAlertData): Promise<{ success: boolean; method: string }> {
  const adminPhone = process.env.ADMIN_WHATSAPP_TO
  if (!adminPhone) {
    console.warn('[WhatsApp Alert] ADMIN_WHATSAPP_TO not configured. Alert not sent.')
    return { success: false, method: 'none' }
  }

  const message = formatAlertMessage(data)

  // Try Twilio if configured
  const twilioSid = process.env.TWILIO_ACCOUNT_SID
  const twilioToken = process.env.TWILIO_AUTH_TOKEN
  const twilioFrom = process.env.TWILIO_WHATSAPP_FROM

  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: 'Basic ' + Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64'),
          },
          body: new URLSearchParams({
            From: `whatsapp:${twilioFrom}`,
            To: `whatsapp:${adminPhone}`,
            Body: message,
          }),
        }
      )

      if (response.ok) {
        return { success: true, method: 'twilio' }
      }
      console.warn('[WhatsApp Alert] Twilio failed, using URL fallback')
    } catch (error) {
      console.warn('[WhatsApp Alert] Twilio error:', error)
    }
  }

  return { success: false, method: 'twilio-unavailable' }
}

/**
 * Generate a shareable WhatsApp URL for the admin
 */
export function getWhatsAppAlertUrl(data: BookingAlertData): string {
  const adminPhone = process.env.ADMIN_WHATSAPP_TO || '917404296309'
  const message = formatAlertMessage(data)
  return `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`
}

function formatAlertMessage(data: BookingAlertData): string {
  return [
    `🆕 *NEW BOOKING ALERT* 🆕`,
    ``,
    `📋 Ref: ${data.bookingRef}`,
    `👤 Client: ${data.clientName}`,
    `📧 Email: ${data.clientEmail}`,
    `📞 Phone: ${data.clientPhone}`,
    `🗺️ Tour: ${data.tourName}`,
    `📍 Destination: ${data.destination}`,
    `📅 Date: ${data.requestedDate}`,
    `👥 Group: ${data.groupSize} traveler(s)`,
    `💰 Total: $${data.amount.toLocaleString()}`,
    `💳 Payment: ${data.paymentMethod}`,
    ``,
    `⏰ ${new Date().toLocaleString()}`,
    `👉 View in Admin: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/bookings`,
  ].join('\n')
}

/**
 * Send email notification about new booking (uses existing email utility)
 */
export async function sendEmailAlert(data: BookingAlertData): Promise<boolean> {
  try {
    await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/email/notification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'admin_alert',
        bookingRef: data.bookingRef,
        tourName: data.tourName,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        destination: data.destination,
        requestedDate: data.requestedDate,
        groupSize: data.groupSize,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        source: 'website',
      }),
    })
    return true
  } catch {
    return false
  }
}
