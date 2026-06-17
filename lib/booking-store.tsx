'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

export interface Booking {
  id: string
  bookingRef: string
  clientName: string
  clientEmail: string
  clientPhone: string
  country: string
  tour: string
  destination: string
  requestedDate: string
  groupSize: number
  amount: number
  status: 'pending' | 'confirmed' | 'rejected'
  accommodation: string
  dietaryPreferences: string[]
  pickup: string
  specialRequests: string
  emergencyContact: string
  paymentMethod: 'paypal' | 'whatsapp' | 'none'
  notes: string
  requestedAt: string
  source: 'website' | 'admin'
}

interface BookingContextType {
  bookings: Booking[]
  addBooking: (booking: Omit<Booking, 'id' | 'requestedAt' | 'status'>) => Booking
  updateBooking: (id: string, data: Partial<Booking>) => void
  deleteBooking: (id: string) => void
  getBooking: (id: string) => Booking | undefined
}

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: '1',
    bookingRef: 'INDT-A1B2C',
    clientName: 'Sarah Johnson',
    clientEmail: 'sarah@example.com',
    clientPhone: '+1-555-0101',
    country: 'United States',
    tour: 'Taj Mahal & Agra Fort Premium',
    destination: 'Agra',
    requestedDate: '2026-07-15',
    groupSize: 4,
    amount: 5196,
    status: 'pending',
    accommodation: 'premium',
    dietaryPreferences: ['Vegetarian'],
    pickup: 'Delhi Airport',
    specialRequests: '',
    emergencyContact: '+1-555-0199',
    paymentMethod: 'none',
    notes: '',
    requestedAt: new Date(Date.now() - 7200000).toISOString(),
    source: 'website',
  },
  {
    id: '2',
    bookingRef: 'INDT-D4E5F',
    clientName: 'Marco Rossi',
    clientEmail: 'marco@example.com',
    clientPhone: '+39-555-0202',
    country: 'Italy',
    tour: 'Rajasthan Palace & Culture',
    destination: 'Jaipur, Udaipur',
    requestedDate: '2026-08-01',
    groupSize: 2,
    amount: 2998,
    status: 'confirmed',
    accommodation: 'luxury',
    dietaryPreferences: ['Halal'],
    pickup: 'Jaipur Airport',
    specialRequests: 'VIP client - special arrangements needed',
    emergencyContact: '+39-555-0299',
    paymentMethod: 'paypal',
    notes: 'VIP client - special arrangements needed',
    requestedAt: new Date(Date.now() - 18000000).toISOString(),
    source: 'website',
  },
  {
    id: '3',
    bookingRef: 'INDT-G7H8I',
    clientName: 'Emma Chen',
    clientEmail: 'emma@example.com',
    clientPhone: '+86-555-0303',
    country: 'China',
    tour: 'Kerala Backwaters Luxury',
    destination: 'Kochi, Alleppey',
    requestedDate: '2026-07-28',
    groupSize: 3,
    amount: 3897,
    status: 'pending',
    accommodation: 'standard',
    dietaryPreferences: ['Gluten-Free'],
    pickup: 'Kochi Airport',
    specialRequests: '',
    emergencyContact: '+86-555-0399',
    paymentMethod: 'none',
    notes: '',
    requestedAt: new Date(Date.now() - 1800000).toISOString(),
    source: 'website',
  },
  {
    id: '4',
    bookingRef: 'INDT-J9K0L',
    clientName: 'James Patterson',
    clientEmail: 'james@example.com',
    clientPhone: '+44-555-0404',
    country: 'United Kingdom',
    tour: 'Varanasi Spiritual Journey',
    destination: 'Varanasi',
    requestedDate: '2026-08-10',
    groupSize: 1,
    amount: 1499,
    status: 'rejected',
    accommodation: 'standard',
    dietaryPreferences: [],
    pickup: '',
    specialRequests: '',
    emergencyContact: '+44-555-0499',
    paymentMethod: 'none',
    notes: 'Date unavailable',
    requestedAt: new Date(Date.now() - 86400000).toISOString(),
    source: 'admin',
  },
  {
    id: '5',
    bookingRef: 'INDT-M1N2O',
    clientName: 'Lucia Fontana',
    clientEmail: 'lucia@example.com',
    clientPhone: '+34-555-0505',
    country: 'Spain',
    tour: 'Himalayan Trek Adventure',
    destination: 'Manali, Shimla',
    requestedDate: '2026-09-05',
    groupSize: 6,
    amount: 8994,
    status: 'pending',
    accommodation: 'premium',
    dietaryPreferences: ['Vegetarian', 'Vegan'],
    pickup: 'Delhi Airport',
    specialRequests: 'Requesting vegetarian meals',
    emergencyContact: '+34-555-0599',
    paymentMethod: 'whatsapp',
    notes: 'Requesting vegetarian meals',
    requestedAt: new Date(Date.now() - 2700000).toISOString(),
    source: 'website',
  },
]

const BookingContext = createContext<BookingContextType | undefined>(undefined)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS)

  const addBooking = useCallback((bookingData: Omit<Booking, 'id' | 'requestedAt' | 'status'>): Booking => {
    const newBooking: Booking = {
      ...bookingData,
      id: Date.now().toString(),
      status: 'pending',
      requestedAt: new Date().toISOString(),
    }
    setBookings(prev => [newBooking, ...prev])
    return newBooking
  }, [])

  const updateBooking = useCallback((id: string, data: Partial<Booking>) => {
    setBookings(prev => prev.map(b =>
      b.id === id ? { ...b, ...data } : b
    ))
  }, [])

  const deleteBooking = useCallback((id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id))
  }, [])

  const getBooking = useCallback((id: string) => {
    return bookings.find(b => b.id === id)
  }, [bookings])

  return (
    <BookingContext.Provider value={{ bookings, addBooking, updateBooking, deleteBooking, getBooking }}>
      {children}
    </BookingContext.Provider>
  )
}

export function useBookings() {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider')
  }
  return context
}
