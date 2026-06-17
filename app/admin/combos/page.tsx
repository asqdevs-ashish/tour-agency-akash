'use client'

import { useState, useEffect } from 'react'
import {
  Gift, MapPin, Users, DollarSign, Percent, CheckCircle,
  Clock, Search, CalendarDays, X, Trash2, MessageCircle,
  ChevronRight, ExternalLink
} from 'lucide-react'
import { getComboBookings, type ComboBooking } from '@/lib/multi-city-booking'

const SAMPLE_COMBO_BOOKINGS: ComboBooking[] = [
  {
    id: 'COMBO-SAMPLE001',
    tours: [
      { tourId: '1', title: 'Taj Mahal & Agra Fort Premium Tour', destination: 'Agra, Uttar Pradesh', date: '2026-08-15', travelers: 2, price: 1299 },
      { tourId: '2', title: 'Rajasthan Royal Palace & Culture Tour', destination: 'Jaipur, Rajasthan', date: '2026-08-20', travelers: 2, price: 1899 },
    ],
    totalTravelers: 2,
    totalAmount: 6396,
    discountAmount: 320,
    finalAmount: 6076,
    email: 'sarah@example.com',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: 'COMBO-SAMPLE002',
    tours: [
      { tourId: '3', title: 'Kerala Backwaters & Ayurveda Retreat', destination: 'Kerala, South India', date: '2026-09-10', travelers: 3, price: 1599 },
      { tourId: '5', title: 'Himalayan Trek Adventure', destination: 'Himachal Pradesh', date: '2026-09-25', travelers: 3, price: 2199 },
      { tourId: '1', title: 'Taj Mahal & Agra Fort Premium Tour', destination: 'Agra, Uttar Pradesh', date: '2026-10-01', travelers: 3, price: 1299 },
    ],
    totalTravelers: 3,
    totalAmount: 15291,
    discountAmount: 1529,
    finalAmount: 13762,
    email: 'marco@example.com',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
  },
  {
    id: 'COMBO-SAMPLE003',
    tours: [
      { tourId: '4', title: 'Varanasi Spiritual Journey', destination: 'Varanasi, Uttar Pradesh', date: '2026-10-05', travelers: 1, price: 899 },
      { tourId: '1', title: 'Taj Mahal & Agra Fort Premium Tour', destination: 'Agra, Uttar Pradesh', date: '2026-10-10', travelers: 1, price: 1299 },
      { tourId: '2', title: 'Rajasthan Royal Palace & Culture Tour', destination: 'Jaipur, Rajasthan', date: '2026-10-15', travelers: 1, price: 1899 },
      { tourId: '3', title: 'Kerala Backwaters & Ayurveda Retreat', destination: 'Kerala, South India', date: '2026-10-22', travelers: 1, price: 1599 },
    ],
    totalTravelers: 1,
    totalAmount: 5696,
    discountAmount: 854,
    finalAmount: 4842,
    email: 'emma@example.com',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(),
  },
]

export default function AdminCombosPage() {
  const [bookings, setBookings] = useState<ComboBooking[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed'>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    const stored = getComboBookings()
    const all = [...SAMPLE_COMBO_BOOKINGS, ...stored]
    const seen = new Set<string>()
    setBookings(all.filter(b => {
      if (seen.has(b.id)) return false
      seen.add(b.id)
      return true
    }))
  }, [])

  const handleDelete = (id: string) => {
    const updated = bookings.filter(b => b.id !== id)
    setBookings(updated)
    try {
      localStorage.setItem('combo_bookings', JSON.stringify(updated.filter(
        b => !SAMPLE_COMBO_BOOKINGS.some(s => s.id === b.id)
      )))
    } catch {}
    setDeleteConfirm(null)
  }

  const toggleStatus = (id: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id !== id) return b
      const newStatus = b.status === 'pending' ? 'confirmed' : 'pending'
      return { ...b, status: newStatus }
    }))
    try {
      const stored = getComboBookings()
      const updated = stored.map(b => {
        if (b.id === id) {
          return { ...b, status: b.status === 'pending' ? 'confirmed' as const : 'pending' as const }
        }
        return b
      })
      localStorage.setItem('combo_bookings', JSON.stringify(updated))
    } catch {}
  }

  const getWhatsAppMessage = (booking: ComboBooking) => {
    const details = booking.tours.map((t, i) =>
      `${i + 1}. ${t.title} — ${t.date} (${t.travelers} travelers)`
    ).join('\n')
    const msg = `📋 *Combo Booking: ${booking.id}*\n\n${details}\n\n💰 Total: $${booking.finalAmount.toLocaleString()}`
    return encodeURIComponent(msg)
  }

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = !searchQuery ||
      b.tours.some(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.destination.toLowerCase().includes(searchQuery.toLowerCase())
      ) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.email.toLowerCase().includes(searchQuery.toLowerCase())
    if (statusFilter === 'all') return matchesSearch
    return matchesSearch && b.status === statusFilter
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const totalRevenue = bookings.reduce((s, b) => s + b.finalAmount, 0)
  const totalDiscount = bookings.reduce((s, b) => s + b.discountAmount, 0)

  return (
    <div className="p-4 sm:p-6 space-y-6 min-h-full animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Combos', value: bookings.length, icon: Gift, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all">
              <div className={`p-2 rounded-lg ${stat.bg} w-fit mb-2`}>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="text-xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          )
        })}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by tour, destination, ref, or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="flex gap-2">
          {(['all', 'pending', 'confirmed'] as const).map(s => (
            <button key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all capitalize ${
                statusFilter === s
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-secondary text-muted-foreground hover:text-foreground border border-border'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Combo List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-20">
          <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
          <h2 className="text-lg font-bold text-foreground mb-2">No Combo Bookings Found</h2>
          <p className="text-muted-foreground text-sm">
            {searchQuery ? 'Try a different search term.' : 'No multi-city bookings yet from customers.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map(booking => {
            const discountPct = Math.round((booking.discountAmount / booking.totalAmount) * 100)
            const isExpanded = expandedId === booking.id
            const cities = [...new Set(booking.tours.map(t => t.destination.split(',')[0].trim()))]
            const whatsappUrl = `https://wa.me/917404296309?text=${getWhatsAppMessage(booking)}`

            return (
              <div key={booking.id}
                className="bg-card border border-border/50 rounded-xl overflow-hidden hover:shadow-md transition-all">
                
                {/* Header Row */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      booking.status === 'confirmed'
                        ? 'bg-green-100 dark:bg-green-900/20'
                        : 'bg-yellow-100 dark:bg-yellow-900/20'
                    }`}>
                      {booking.status === 'confirmed'
                        ? <CheckCircle className="w-5 h-5 text-green-600" />
                        : <Clock className="w-5 h-5 text-yellow-600" />
                      }
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{booking.id}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          booking.status === 'confirmed'
                            ? 'bg-green-100 dark:bg-green-900/20 text-green-600'
                            : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-foreground truncate mt-0.5">
                        {cities.join(' → ')} • {booking.tours.length} tours
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {booking.email} • {new Date(booking.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-shrink-0">
                    <div className="text-right">
                      <div className="text-lg font-bold text-foreground">${booking.finalAmount.toLocaleString()}</div>
                      {discountPct > 0 && (
                        <div className="text-[10px] text-green-600 flex items-center gap-0.5 justify-end">
                          <Percent className="w-2.5 h-2.5" /> -{discountPct}%
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                      className="p-1.5 hover:bg-secondary rounded-lg transition-all"
                    >
                      <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-border/50 pt-3 space-y-4 animate-fade-in">
                    {/* Tour List */}
                    <div className="space-y-2">
                      {booking.tours.map((tour, i) => (
                        <div key={i} className="flex items-center gap-3 py-2 px-3 bg-secondary/50 rounded-lg">
                          <span className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-[10px] font-bold text-orange-600 flex-shrink-0">
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-foreground truncate">{tour.title}</div>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span><MapPin className="w-2.5 h-2.5 inline" /> {tour.destination.split(',')[0]}</span>
                              <span><CalendarDays className="w-2.5 h-2.5 inline" /> {tour.date}</span>
                              <span><Users className="w-2.5 h-2.5 inline" /> {tour.travelers}</span>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-foreground">${(tour.price * tour.travelers).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>

                    {/* Pricing */}
                    <div className="bg-card border border-border rounded-xl p-3 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="text-foreground">${booking.totalAmount.toLocaleString()}</span>
                      </div>
                      {discountPct > 0 && (
                        <div className="flex justify-between text-xs">
                          <span className="text-green-600 font-medium">Combo Discount ({discountPct}%)</span>
                          <span className="text-green-600 font-semibold">-${booking.discountAmount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm font-bold border-t border-border pt-2 mt-2">
                        <span className="text-foreground">Total</span>
                        <span className="text-orange-600">${booking.finalAmount.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <button onClick={() => toggleStatus(booking.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          booking.status === 'pending'
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-yellow-600 text-white hover:bg-yellow-700'
                        }`}>
                        {booking.status === 'pending' ? '✓ Confirm' : '↩ Revert to Pending'}
                      </button>
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366]/10 text-[#128C7E] rounded-lg text-xs font-semibold hover:bg-[#25D366]/20 transition-all">
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                      <a href={`mailto:${booking.email}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all">
                        <ExternalLink className="w-3.5 h-3.5" /> Email
                      </a>
                      <div className="ml-auto">
                        {deleteConfirm === booking.id ? (
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => handleDelete(booking.id)}
                              className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700">Confirm</button>
                            <button onClick={() => setDeleteConfirm(null)}
                              className="px-3 py-1.5 bg-secondary text-foreground rounded-lg text-xs font-medium">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(booking.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-muted-foreground hover:text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Summary */}
      {bookings.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3 bg-card border border-border rounded-xl text-xs text-muted-foreground">
          <span>Total: <strong className="text-foreground">{bookings.length}</strong> combo bookings</span>
          <span>Discounts given: <strong className="text-green-600">-${totalDiscount.toLocaleString()}</strong></span>
          <span>Revenue: <strong className="text-foreground">${totalRevenue.toLocaleString()}</strong></span>
        </div>
      )}
    </div>
  )
}
