'use client'

import { useState, useEffect } from 'react'
import {
  Gift, MapPin, Users, Percent, CheckCircle,
  Clock, Search, ChevronRight, CalendarDays,
  MessageCircle, ExternalLink, Trash2
} from 'lucide-react'
import Link from 'next/link'
import { getComboBookings, type ComboBooking } from '@/lib/multi-city-booking'
import { useTranslation } from '@/lib/i18n-context'

// Sample combo bookings for demo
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

export default function MyCombosPage() {
  const { t } = useTranslation()
  const [bookings, setBookings] = useState<ComboBooking[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed'>('all')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    const stored = getComboBookings()
    // Merge samples + stored, deduplicate by id
    const all = [...SAMPLE_COMBO_BOOKINGS, ...stored]
    const seen = new Set<string>()
    const deduped = all.filter(b => {
      if (seen.has(b.id)) return false
      seen.add(b.id)
      return true
    })
    setBookings(deduped)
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

  const getDiscountBadge = (pct: number) => {
    if (pct >= 15) return { label: `🔥 ${pct}% SUPER SAVER`, color: 'bg-purple-600' }
    if (pct >= 10) return { label: `⭐ ${pct}% GREAT DEAL`, color: 'bg-orange-600' }
    if (pct >= 5) return { label: `💫 ${pct}% COMBO SAVING`, color: 'bg-green-600' }
    return null
  }

  const getWhatsAppMessage = (booking: ComboBooking) => {
    const details = booking.tours.map((t, i) =>
      `${i + 1}. ${t.title} — ${t.date} (${t.travelers} travelers)`
    ).join('\n')
    const msg = `📋 *Combo Booking: ${booking.id}*\n\n${details}\n\n💰 Total: $${booking.finalAmount.toLocaleString()}`
    return encodeURIComponent(msg)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">
            {t('multiCity.myCombos') || 'My Combos'}
          </span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 flex items-center justify-center">
              <Gift className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                {t('multiCity.myCombos') || 'My Combos'}
              </h1>
              <p className="text-muted-foreground text-sm">
                {t('multiCity.myCombosDesc') || 'View and manage your multi-city booking packages'}
              </p>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('multiCity.searchCombos') || 'Search by tour, destination, or reference...'}
              className="w-full pl-10 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div className="flex gap-2">
            {(['all', 'pending', 'confirmed'] as const).map(status => (
              <button key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all capitalize ${
                  statusFilter === status
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-secondary text-muted-foreground hover:text-foreground border border-border'
                }`}>
                {status === 'all' ? (t('common.all') || 'All') : status}
              </button>
            ))}
          </div>
        </div>

        {/* Combo Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Gift className="w-8 h-8 text-muted-foreground opacity-40" />
            </div>
            <h2 className="text-lg font-bold text-foreground mb-2">
              {t('multiCity.noCombos') || 'No Combo Bookings Yet'}
            </h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              {searchQuery
                ? (t('multiCity.noSearchResults') || 'Try a different search term.')
                : (t('multiCity.noCombosDesc') || 'Create your first multi-city package and save up to 15% on your Indian adventure!')}
            </p>
            {!searchQuery && (
              <Link href="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
              >
                <Gift className="w-4 h-4" />
                {t('multiCity.createCombo') || 'Create a Combo'}
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(booking => {
              const discountPct = Math.round((booking.discountAmount / booking.totalAmount) * 100)
              const badge = getDiscountBadge(discountPct)
              const cities = [...new Set(booking.tours.map(t => t.destination.split(',')[0].trim()))]
              const whatsappUrl = `https://wa.me/917404296309?text=${getWhatsAppMessage(booking)}`

              return (
                <div key={booking.id}
                  className="bg-card border border-border/50 rounded-2xl overflow-hidden hover:shadow-lg transition-all group">
                  
                  {/* Top Bar */}
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      {/* Status + ID */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          booking.status === 'confirmed'
                            ? 'bg-green-100 dark:bg-green-900/20'
                            : 'bg-orange-100 dark:bg-orange-900/20'
                        }`}>
                          {booking.status === 'confirmed'
                            ? <CheckCircle className="w-5 h-5 text-green-600" />
                            : <Clock className="w-5 h-5 text-orange-600" />
                          }
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground text-sm truncate">
                              {cities.join(' → ')}
                            </h3>
                            {badge && (
                              <span className={`hidden sm:inline px-2 py-0.5 ${badge.color} text-white rounded-full text-[9px] font-bold whitespace-nowrap`}>
                                {badge.label}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            <span className="font-mono text-[10px]">{booking.id}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <CalendarDays className="w-3 h-3" />
                              {new Date(booking.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Amount */}
                      <div className="text-right flex-shrink-0">
                        <div className="text-xl font-bold text-foreground">${booking.finalAmount.toLocaleString()}</div>
                        <div className="flex items-center gap-1 justify-end">
                          {discountPct > 0 && (
                            <span className="text-[10px] text-green-600 font-medium flex items-center gap-0.5">
                              <Percent className="w-2.5 h-2.5" />
                              Save {discountPct}%
                            </span>
                          )}
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            booking.status === 'confirmed'
                              ? 'bg-green-100 dark:bg-green-900/20 text-green-600'
                              : 'bg-orange-100 dark:bg-orange-900/20 text-orange-600'
                          }`}>
                            {booking.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tours Preview */}
                  <div className="px-4 sm:px-5 pb-3 sm:pb-4">
                    <div className="space-y-2">
                      {booking.tours.map((tour, i) => (
                        <div key={i} className="flex items-center gap-3 py-2 px-3 bg-secondary/50 rounded-xl">
                          <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-[10px] font-bold text-orange-600 flex-shrink-0">
                            {i + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-foreground truncate">{tour.title}</div>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span className="flex items-center gap-0.5">
                                <MapPin className="w-2.5 h-2.5" /> {tour.destination.split(',')[0]}
                              </span>
                              <span className="flex items-center gap-0.5">
                                <CalendarDays className="w-2.5 h-2.5" /> {new Date(tour.date).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-0.5">
                                <Users className="w-2.5 h-2.5" /> {tour.travelers}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-semibold text-foreground">${(tour.price * tour.travelers).toLocaleString()}</div>
                            <div className="text-[9px] text-muted-foreground">${tour.price}/person</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing Summary */}
                  <div className="px-4 sm:px-5 pb-3 sm:pb-4">
                    <div className="flex items-center justify-between py-2 px-3 bg-card border border-border rounded-xl">
                      <div className="text-xs text-muted-foreground space-y-0.5">
                        <div>{t('multiCity.subtotal') || 'Subtotal'}: <span className="line-through">${booking.totalAmount.toLocaleString()}</span></div>
                        {discountPct > 0 && (
                          <div className="text-green-600 font-medium">
                            {t('multiCity.comboDiscount') || 'Combo Discount'} ({discountPct}%): -${booking.discountAmount.toLocaleString()}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-orange-600">${booking.finalAmount.toLocaleString()}</div>
                        <div className="text-[9px] text-muted-foreground">{booking.tours.length} tours • {cities.length} cities</div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-4 sm:px-5 py-3 border-t border-border/50 flex items-center gap-2">
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366]/10 text-[#128C7E] rounded-lg text-xs font-semibold hover:bg-[#25D366]/20 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <Link href={`/my-bookings`}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary text-foreground rounded-lg text-xs font-medium hover:bg-secondary/80 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t('common.viewAll') || 'View All →'}
                    </Link>
                    <div className="ml-auto">
                      {deleteConfirm === booking.id ? (
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => handleDelete(booking.id)}
                            className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-all"
                          >
                            {t('common.confirm') || 'Confirm'}
                          </button>
                          <button onClick={() => setDeleteConfirm(null)}
                            className="px-3 py-1.5 bg-secondary text-foreground rounded-lg text-xs font-medium hover:bg-secondary/80 transition-all"
                          >
                            {t('common.cancel') || 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setDeleteConfirm(booking.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-muted-foreground hover:text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t('common.delete') || 'Delete'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Bottom CTA */}
        {filteredBookings.length > 0 && (
          <div className="mt-8 text-center">
            <Link href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              <Gift className="w-4 h-4" />
              {t('multiCity.createAnotherCombo') || 'Create Another Combo'}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
