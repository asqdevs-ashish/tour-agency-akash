import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { tours } from "../store"

// GET /api/admin/tours/[id] - Get single tour
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const tour = tours.find((t) => t.id === id)

  if (!tour) {
    return NextResponse.json({ error: "Tour not found" }, { status: 404 })
  }

  return NextResponse.json({ tour })
}

// PUT /api/admin/tours/[id] - Update tour
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const index = tours.findIndex((t) => t.id === id)

  if (index === -1) {
    return NextResponse.json({ error: "Tour not found" }, { status: 404 })
  }

  try {
    const body = await request.json()
    tours[index] = {
      ...tours[index],
      ...body,
      id, // prevent id change
      updatedAt: new Date().toISOString(),
    }
    return NextResponse.json({ tour: tours[index] })
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}

// DELETE /api/admin/tours/[id] - Delete tour
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const index = tours.findIndex((t) => t.id === id)

  if (index === -1) {
    return NextResponse.json({ error: "Tour not found" }, { status: 404 })
  }

  tours.splice(index, 1)
  return NextResponse.json({ success: true })
}
