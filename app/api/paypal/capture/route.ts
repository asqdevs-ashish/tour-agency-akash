import { NextResponse } from 'next/server'

const PAYPAL_API = process.env.PAYPAL_SANDBOX === 'true'
  ? 'https://api-m.sandbox.paypal.com'
  : 'https://api-m.paypal.com'

async function getAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return { access_token: 'mock_token', isMock: true }
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })

  if (!res.ok) {
    throw new Error('Failed to get PayPal access token')
  }

  const data = await res.json()
  return { access_token: data.access_token, isMock: false }
}

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json()

    if (!orderId) {
      return NextResponse.json({ error: 'Missing order ID' }, { status: 400 })
    }

    // Handle mock orders
    if (orderId.startsWith('MOCK_')) {
      return NextResponse.json({
        status: 'COMPLETED',
        captureId: `CAPTURE_MOCK_${Date.now()}`,
        mock: true,
      })
    }

    const { access_token } = await getAccessToken()

    const res = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${access_token}`,
      },
    })

    if (!res.ok) {
      const error = await res.json()
      return NextResponse.json({ error: error.message || 'Failed to capture payment' }, { status: 500 })
    }

    const capture = await res.json()
    return NextResponse.json({
      status: capture.status,
      captureId: capture.purchase_units?.[0]?.payments?.captures?.[0]?.id,
    })
  } catch (err: any) {
    console.error('PayPal capture error:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
