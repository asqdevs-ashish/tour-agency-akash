/**
 * Multi-City Booking
 * Allows booking multiple tours in a single checkout
 */

export interface ComboTour {
  tourId: string
  title: string
  destination: string
  date: string
  travelers: number
  price: number
}

export interface ComboBooking {
  id: string
  tours: ComboTour[]
  totalTravelers: number
  totalAmount: number
  discountAmount: number
  finalAmount: number
  email: string
  status: 'pending' | 'confirmed'
  createdAt: string
}

/**
 * Calculate combo discount
 * 2 tours = 5% off, 3 tours = 10% off, 4+ tours = 15% off
 */
export function calculateComboDiscount(tourCount: number): number {
  if (tourCount >= 4) return 15
  if (tourCount >= 3) return 10
  if (tourCount >= 2) return 5
  return 0
}

/**
 * Generate a combo booking with pricing
 */
export function createComboBooking(tours: ComboTour[], email: string): ComboBooking {
  const totalTravelers = Math.max(...tours.map(t => t.travelers))
  const totalAmount = tours.reduce((sum, t) => sum + t.price * t.travelers, 0)
  const discountPct = calculateComboDiscount(tours.length)
  const discountAmount = Math.round(totalAmount * discountPct / 100)
  const finalAmount = totalAmount - discountAmount

  return {
    id: `COMBO-${Date.now().toString(36).toUpperCase()}`,
    tours,
    totalTravelers,
    totalAmount,
    discountAmount,
    finalAmount,
    email,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
}

/**
 * Save combo booking to localStorage
 */
export function saveComboBooking(booking: ComboBooking): void {
  try {
    const existing = JSON.parse(localStorage.getItem('combo_bookings') || '[]')
    existing.unshift(booking)
    localStorage.setItem('combo_bookings', JSON.stringify(existing))
  } catch {}
}

/**
 * Get all combo bookings from localStorage
 */
export function getComboBookings(): ComboBooking[] {
  try {
    return JSON.parse(localStorage.getItem('combo_bookings') || '[]')
  } catch {
    return []
  }
}
