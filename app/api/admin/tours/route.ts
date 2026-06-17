import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { tours, type TourData } from "./store"

// GET /api/admin/tours - List all tours
export async function GET() {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({ tours })
}

// POST /api/admin/tours - Create a new tour
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const now = new Date().toISOString()

    const newTour: TourData = {
      id: Date.now().toString(),
      title: body.title,
      rating: body.rating ?? 4.5,
      reviews: body.reviews ?? 0,
      location: body.location,
      duration: body.duration,
      groupSize: body.groupSize,
      price: body.price,
      overview: body.overview,
      highlights: body.highlights || [],
      itinerary: body.itinerary || [],
      image: body.image || "",
      category: body.category || "Cultural",
      disabledDates: body.disabledDates || [],
      createdAt: now,
      updatedAt: now,
    }

    tours.push(newTour)
    return NextResponse.json({ tour: newTour }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
