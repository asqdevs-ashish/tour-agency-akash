import { NextRequest, NextResponse } from 'next/server'

// Customer accounts are stored in localStorage on the client.
// This API route provides a server-side endpoint for validation
// and future database integration.

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, phone } = body

    // Server-side validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and password are required.' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters.' },
        { status: 400 }
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format.' },
        { status: 400 }
      )
    }

    // Note: In production, you'd check a database here.
    // For now, customer storage is handled client-side via localStorage.
    // The API validates input and returns success to allow client-side storage.

    return NextResponse.json({
      success: true,
      message: 'Account created successfully. Please sign in.',
    })
  } catch (error) {
    console.error('[Register API] Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}
