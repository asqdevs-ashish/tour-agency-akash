'use client'

import { useState, useCallback } from 'react'
import {
  X, MapPin, Clock, Users, Star, CheckCircle, Percent,
  ChevronRight, CreditCard, Gift, Sparkles, Mail, Phone, User,
  Shield, MessageCircle, Trash2, Plus, Minus, ArrowLeft, Send,
  Luggage, CalendarDays
} from 'lucide-react'
import Link from 'next/link'
import { useTours } from '@/lib/tour-store'
import { useTranslation } from '@/lib/i18n-context'
import { calculateComboDiscount, createComboBooking, saveComboBooking, type ComboTour } from '@/lib/multi-city-booking'

interface MultiCityBookingProps {
  isOpen: boolean
  onClose: () => void
}

type ComboStep = 'select-tours' | 'dates-travelers' | 'summary-contact' | 'confirmation'

interface TourSelection {
  tourId: string
  date: string
  travelers: number
}

const ACCOMMODATION_OPTIONS = [
  { id: 'standard', label: 'Standard', desc: '3★ Hotels', icon: '🏨' },
  { id: 'premium', label: 'Premium', desc: '4★ Hotels', icon: '🏩' },
  { id: 'luxury', label: 'Luxury', desc: '5★ Resorts', icon: '👑' },
]

export default function MultiCityBooking({ isOpen, onClose }: MultiCityBookingProps) {
  const { t } = useTranslation()
  const { tours } = useTours()
  const [step, setStep] = useState<ComboStep>('select-tours')
  const [selections, setSelections] = useState<TourSelection[]>([])
  const [form, setForm] = useState({ fullName: '', email: '', phone: '' })
  const [accommodation, setAccommodation] = useState('standard')
  const [confirmedRef, setConfirmedRef] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmitBooking = useCallback(async () => {
    setSubmitting(true)
    try {
      const comboSelections: ComboTour[] = selections.map(sel => {
        const tour = tours.find(t => t.id === sel.tourId)!
        return {
          tourId: sel.tourId,
          title: tour.title,
          destination: tour.location,
          date: sel.date,
          travelers: sel.travelers,
          price: tour.price,
        }
      })

      const booking = createComboBooking(comboSelections, form.email)
      saveComboBooking(booking)
      setConfirmedRef(booking.id)
      setStep('confirmation')

      fetch('/api/email/combo-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef: booking.id,
          tours: comboSelections,
          totalAmount: booking.totalAmount,
          discountAmount: booking.discountAmount,
          finalAmount: booking.finalAmount,
          email: form.email,
          accommodation: accommodation,
          submittedAt: new Date().toISOString(),
        }),
      }).catch(e => console.warn('[Email] Combo notification failed:', e))
    } finally {
      setSubmitting(false)
    }
  }, [selections, tours, form.email, accommodation])

  if (!isOpen) return null

  const selectedTours = tours.filter(t => selections.some(s => s.tourId === t.id))
  const totalTours = selections.length
  const discountPct = calculateComboDiscount(totalTours)

  const totalOriginal = selections.reduce((sum, sel) => {
    const tour = tours.find(t => t.id === sel.tourId)
    return sum + (tour ? tour.price * sel.travelers : 0)
  }, 0)
  const discountAmount = Math.round(totalOriginal * discountPct / 100)
  const finalAmount = totalOriginal - discountAmount

  const toggleTour = (tourId: string) => {
    setSelections(prev => {
      const exists = prev.find(s => s.tourId === tourId)
      if (exists) return prev.filter(s => s.tourId !== tourId)
      if (prev.length >= 4) return prev
      return [...prev, { tourId, date: '', travelers: 2 }]
    })
  }

  const updateSelection = (tourId: string, key: keyof TourSelection, value: any) => {
    setSelections(prev => prev.map(s => s.tourId === tourId ? { ...s, [key]: value } : s))
  }

  const removeSelection = (tourId: string) => {
    setSelections(prev => prev.filter(s => s.tourId !== tourId))
  }

  const allDatesFilled = selections.every(s => s.date)
  const contactValid = form.fullName.length > 0 && form.email.length > 0 && form.phone.length > 0

  const getDiscountColor = () => {
    if (discountPct >= 15) return 'from-purple-600 to-pink-600'
    if (discountPct >= 10) return 'from-orange-600 to-rose-600'
    if (discountPct >= 5) return 'from-green-600 to-emerald-600'
    return 'from-gray-500 to-gray-600'
  }

  const getDiscountBadge = () => {
    if (totalTours === 0) return null
    if (totalTours >= 4) return { label: `🔥 ${discountPct}% SUPER SAVER`, color: 'bg-purple-600' }
    if (totalTours >= 3) return { label: `⭐ ${discountPct}% GREAT DEAL`, color: 'bg-orange-600' }
    if (totalTours >= 2) return { label: `💫 ${discountPct}% COMBO SAVING`, color: 'bg-green-600' }
    return null
  }

  const getMonthDays = () => {
    const days: Date[] = []
    const today = new Date()
    for (let i = 1; i <= 60; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() + i)
      if (d.getDay() !== 0) days.push(d)
    }
    return days
  }

  const getWhatsAppMessage = () => {
    const details = selections.map((sel, i) => {
      const tour = tours.find(t => t.id === sel.tourId)!
      return `${i + 1}. ${tour.title} — ${sel.date} (${sel.travelers} travelers)`
    }).join('\n')

    const msg = `🆕 *Multi-City Combo Booking* 🆕\n\n` +
      `📋 Ref: ${confirmedRef || `COMBO-${Date.now().toString(36).toUpperCase()}`}\n` +
      `👤 Name: ${form.fullName}\n` +
      `📧 Email: ${form.email}\n` +
      `📞 Phone: ${form.phone}\n\n` +
      `🗺️ *Selected Tours (${totalTours}):*\n${details}\n\n` +
      `💰 Original: $${totalOriginal.toLocaleString()}\n` +
      `🎉 Discount: ${discountPct}% (Save $${discountAmount.toLocaleString()})\n` +
      `💵 Final Total: $${finalAmount.toLocaleString()}\n` +
      `🛏️ Accommodation: ${accommodation.charAt(0).toUpperCase() + accommodation.slice(1)}`

    return encodeURIComponent(msg)
  }

  // --- Step 1: Tour Selection ---
  const renderTourSelection = () => (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 rounded-full text-xs font-semibold text-orange-700 dark:text-orange-300 mb-3">
          <Gift className="w-3.5 h-3.5" />
          {t('multiCity.comboDeals') || 'Combo Deals'}
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-foreground">{t('multiCity.selectTours') || 'Select Your Tours'}</h3>
        <p className="text-sm text-muted-foreground mt-1">{t('multiCity.selectDesc') || 'Choose 2-4 tours and save big with combo discounts'}</p>
      </div>

      {/* Discount Tiers */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { count: 2, discount: 5, icon: '💫', label: t('multiCity.bronze') || 'Bronze', active: totalTours >= 2 },
          { count: 3, discount: 10, icon: '⭐', label: t('multiCity.silver') || 'Silver', active: totalTours >= 3 },
          { count: 4, discount: 15, icon: '👑', label: t('multiCity.gold') || 'Gold', active: totalTours >= 4 },
        ].map(tier => (
          <div
            key={tier.count}
            className={`relative p-3 sm:p-4 rounded-xl border-2 text-center transition-all ${
              tier.active
                ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 shadow-md'
                : 'border-border bg-card/50 opacity-60'
            }`}
          >
            <div className="text-lg sm:text-2xl mb-1">{tier.icon}</div>
            <div className="text-xs font-semibold text-foreground">{tier.count} {t('multiCity.tours') || 'Tours'}</div>
            <div className="text-lg sm:text-2xl font-bold text-orange-600">{tier.discount}%</div>
            <div className="text-[10px] text-muted-foreground">{t('multiCity.off') || 'OFF'}</div>
            {tier.active && (
              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tour Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-foreground">{t('tours.title') || 'Available Tours'}</h4>
          <span className="text-xs text-muted-foreground">{totalTours}/4 {t('multiCity.selected') || 'selected'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {tours.map(tour => {
            const isSelected = selections.some(s => s.tourId === tour.id)
            return (
              <button
                key={tour.id}
                onClick={() => toggleTour(tour.id)}
                disabled={!isSelected && totalTours >= 4}
                className={`group relative flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/15 shadow-md'
                    : 'border-border bg-card hover:border-orange-300 hover:shadow-sm'
                } ${!isSelected && totalTours >= 4 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {/* Image Thumbnail */}
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={tour.image} alt={tour.title} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  
                  {/* Check overlay */}
                  {isSelected && (
                    <div className="absolute inset-0 bg-orange-600/30 flex items-center justify-center backdrop-blur-[1px]">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
                        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-foreground leading-tight line-clamp-2">
                      {tour.title}
                    </h4>
                    <span className="text-sm font-bold text-orange-600 flex-shrink-0">${tour.price}</span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{tour.location}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-0.5">
                      <Clock className="w-3 h-3" />
                      {tour.duration.split('/')[0].trim()}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {tour.rating}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-2 text-xs font-medium text-orange-600 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {t('multiCity.addedToList') || 'Added to combo'}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Tours Summary Bar */}
      {totalTours > 0 && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-foreground">
              {t('multiCity.yourSelection') || 'Your Selection'} ({totalTours})
            </h4>
            {getDiscountBadge() && (
              <span className={`px-2.5 py-1 ${getDiscountBadge()?.color} text-white rounded-full text-[10px] font-bold`}>
                {getDiscountBadge()?.label}
              </span>
            )}
          </div>

          <div className="space-y-2">
            {selections.map(sel => {
              const tour = tours.find(t => t.id === sel.tourId)
              if (!tour) return null
              return (
                <div key={sel.tourId} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={tour.image} alt={tour.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-foreground truncate">{tour.title}</div>
                      <div className="text-[10px] text-muted-foreground">${tour.price}/person</div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeSelection(sel.tourId) }}
                    className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-muted-foreground hover:text-red-600 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="text-sm text-muted-foreground">{t('booking.total') || 'Total'}:</div>
            <div className="text-right">
              <div className="text-lg font-bold text-foreground">${totalOriginal.toLocaleString()}</div>
              {discountPct > 0 && (
                <div className="text-xs text-green-600 font-semibold flex items-center gap-1 justify-end">
                  <Percent className="w-3 h-3" />
                  {t('multiCity.saveDiscount') || `Save ${discountPct}%`} (-${discountAmount.toLocaleString()})
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )

  // --- Step 2: Dates & Travelers ---
  const renderDatesTravelers = () => (
    <div className="space-y-5 sm:space-y-6">
      <div className="text-center">
        <h3 className="text-lg sm:text-xl font-bold text-foreground">{t('multiCity.datesTitle') || 'Dates & Travelers'}</h3>
        <p className="text-sm text-muted-foreground mt-1">{t('multiCity.datesDesc') || 'Select dates and group size for each tour'}</p>
      </div>

      <div className="space-y-4">
        {selections.map((sel, idx) => {
          const tour = tours.find(t => t.id === sel.tourId)
          if (!tour) return null

          return (
            <div key={sel.tourId} className="bg-card border border-border rounded-xl p-4 sm:p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-sm font-bold text-orange-600 flex-shrink-0">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-foreground truncate">{tour.title}</h4>
                  <div className="text-xs text-muted-foreground">{tour.duration} • ${tour.price}/person</div>
                </div>
                <button
                  onClick={() => removeSelection(sel.tourId)}
                  className="ml-auto p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-muted-foreground hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Date Picker */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {t('booking.selectedDate') || 'Select Date'} *
                  </label>
                  <select
                    value={sel.date}
                    onChange={e => updateSelection(sel.tourId, 'date', e.target.value)}
                    className="w-full px-3 py-2.5 bg-secondary border border-border rounded-xl text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="">{t('multiCity.chooseDate') || 'Choose a date...'}</option>
                    {getMonthDays().map(d => {
                      const dateStr = d.toISOString().split('T')[0]
                      const isDisabled = tour.disabledDates?.some(
                        dd => dd instanceof Date && dd.toISOString().split('T')[0] === dateStr
                      )
                      return (
                        <option key={dateStr} value={dateStr} disabled={!!isDisabled}>
                          {d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                          {isDisabled ? ' (Booked)' : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>

                {/* Travelers */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {t('booking.travelers') || 'Travelers'} *
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        if (sel.travelers > 1) updateSelection(sel.tourId, 'travelers', sel.travelers - 1)
                      }}
                      className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center hover:bg-secondary/80 transition-all disabled:opacity-30"
                      disabled={sel.travelers <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="flex-1 text-center">
                      <div className="text-2xl font-bold text-foreground">{sel.travelers}</div>
                      <div className="text-[10px] text-muted-foreground uppercase">
                        {sel.travelers === 1 ? (t('booking.traveler') || 'Traveler') : (t('booking.travelers') || 'Travelers')}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (sel.travelers < 20) updateSelection(sel.tourId, 'travelers', sel.travelers + 1)
                      }}
                      className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center hover:bg-secondary/80 transition-all disabled:opacity-30"
                      disabled={sel.travelers >= 20}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Per-tour pricing */}
              <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{tour.price} × {sel.travelers} {t('booking.travelers') || 'travelers'}</span>
                <span className="font-semibold text-foreground">${(tour.price * sel.travelers).toLocaleString()}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Live Total */}
      <div className={`bg-gradient-to-r ${getDiscountColor()} rounded-xl p-4 text-white`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/80 text-sm">{t('booking.total') || 'Total'}:</span>
          <span className="text-white/60 text-xs line-through">${totalOriginal.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">${finalAmount.toLocaleString()}</div>
            {discountPct > 0 && (
              <div className="text-white/80 text-xs flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {t('multiCity.youSave') || "You've saved"} ${discountAmount.toLocaleString()} ({discountPct}%)
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-xs text-white/70">{totalTours} {t('multiCity.tours') || 'tours'}</div>
            <div className="text-xs text-white/70">
              {t('multiCity.acrossDestinations') || 'across destinations'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  // --- Step 3: Summary & Contact ---
  const renderSummaryContact = () => (
    <div className="space-y-5 sm:space-y-6">
      <div className="text-center">
        <h3 className="text-lg sm:text-xl font-bold text-foreground">{t('multiCity.summaryTitle') || 'Summary & Contact'}</h3>
        <p className="text-sm text-muted-foreground mt-1">{t('multiCity.summaryDesc') || 'Review your combo and enter your details'}</p>
      </div>

      {/* Full Pricing Breakdown */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5 space-y-3">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Luggage className="w-4 h-4 text-orange-600" />
          {t('multiCity.bookingSummary') || 'Booking Summary'}
        </h4>

        <div className="space-y-2">
          {selections.map((sel, i) => {
            const tour = tours.find(t => t.id === sel.tourId)
            if (!tour) return null
            return (
              <div key={sel.tourId} className="flex items-center justify-between text-sm py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-[10px] font-bold text-orange-600 flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs text-foreground truncate">{tour.title}</div>
                    <div className="text-[10px] text-muted-foreground">{sel.date} • {sel.travelers} {t('booking.travelers') || 'travelers'}</div>
                  </div>
                </div>
                <span className="font-semibold text-foreground text-xs">${(tour.price * sel.travelers).toLocaleString()}</span>
              </div>
            )
          })}
        </div>

        <div className="border-t border-border pt-3 space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('multiCity.subtotal') || 'Subtotal'} ({totalTours} {t('multiCity.tours') || 'tours'})</span>
            <span className="text-foreground">${totalOriginal.toLocaleString()}</span>
          </div>
          {discountPct > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-green-600 font-medium flex items-center gap-1">
                <Percent className="w-3.5 h-3.5" />
                {t('multiCity.comboDiscount') || 'Combo Discount'} ({discountPct}%)
              </span>
              <span className="text-green-600 font-semibold">-${discountAmount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('wizard.accommodationMultiplier')?.replace('{name}', '') || 'Accommodation'}</span>
            <span className="capitalize text-foreground">{accommodation}</span>
          </div>
          <div className="border-t border-border pt-3 mt-3 flex justify-between">
            <span className="font-bold text-foreground">{t('multiCity.finalTotal') || 'Final Total'}</span>
            <div className="text-right">
              <div className="text-xl font-bold text-orange-600">${finalAmount.toLocaleString()}</div>
              <div className="text-[10px] text-muted-foreground">{t('multiCity.perPersonAvg') || 'Avg. per person'} — ${Math.round(finalAmount / Math.max(...selections.map(s => s.travelers))).toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Accommodation */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5">
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-3 flex items-center gap-1.5">
          <Luggage className="w-3.5 h-3.5" />
          {t('booking.accommodation') || 'Accommodation Preference'}
        </label>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {ACCOMMODATION_OPTIONS.map(acc => (
            <button
              key={acc.id}
              onClick={() => setAccommodation(acc.id)}
              className={`p-3 rounded-xl border-2 text-center transition-all ${
                accommodation === acc.id
                  ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                  : 'border-border bg-secondary/50 hover:border-primary/30'
              }`}
            >
              <div className="text-lg sm:text-xl mb-0.5">{acc.icon}</div>
              <div className="text-xs font-semibold text-foreground">{acc.label}</div>
              <div className="text-[10px] text-muted-foreground">{acc.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5 space-y-4">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <User className="w-4 h-4 text-orange-600" />
          {t('booking.yourDetails') || 'Your Contact Details'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.fullName') || 'Full Name'} *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" value={form.fullName} onChange={e => setForm(prev => ({ ...prev, fullName: e.target.value }))}
                placeholder="e.g. John Doe"
                className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.email') || 'Email'} *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="email" value={form.email} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="email@example.com"
                className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.phone') || 'Phone'} *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="tel" value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 (555) 123-4567"
                className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  // --- Step 4: Confirmation ---
  const renderConfirmation = () => {
    const whatsappUrl = `https://wa.me/917404296309?text=${getWhatsAppMessage()}`

    return (
      <div className="text-center space-y-6">
        {/* Success Animation */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full flex items-center justify-center">
              <Gift className="w-10 h-10 sm:w-12 sm:h-12 text-green-600" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 sm:w-10 sm:h-10 bg-orange-500 rounded-full flex items-center justify-center ring-2 ring-background animate-bounce">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            {t('multiCity.comboCreated') || 'Combo Created! 🎉'}
          </h2>
          <p className="text-muted-foreground text-sm">
            {t('multiCity.comboCreatedDesc') || 'Your multi-city tour package has been created. Complete payment to secure your spots!'}
          </p>
        </div>

        {/* Booking Reference */}
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="inline-block px-4 py-1.5 bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 rounded-full text-sm font-bold text-orange-600">
            {t('booking.ref', { ref: confirmedRef }) || `Ref: ${confirmedRef}`}
          </div>

          <div className="text-left space-y-2.5 text-sm">
            {selections.map((sel, i) => {
              const tour = tours.find(t => t.id === sel.tourId)
              if (!tour) return null
              return (
                <div key={sel.tourId} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-[10px] font-bold text-orange-600 flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-foreground truncate">{tour.title}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-semibold text-foreground">${(tour.price * sel.travelers).toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground">{sel.date}</div>
                  </div>
                </div>
              )
            })}

            <div className="border-t border-border pt-3 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{t('multiCity.subtotal') || 'Subtotal'}</span>
                <span className="text-foreground">${totalOriginal.toLocaleString()}</span>
              </div>
              {discountPct > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-green-600 font-medium">{t('multiCity.comboDiscount') || 'Combo Discount'} ({discountPct}%)</span>
                  <span className="text-green-600 font-semibold">-${discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-bold border-t border-border pt-2">
                <span className="text-foreground">{t('multiCity.finalTotal') || 'Final Total'}</span>
                <span className="text-orange-600 text-lg">${finalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {t('multiCity.shareWhatsapp') || 'Share your combo details with our team via WhatsApp to complete your booking:'}
          </p>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white rounded-xl font-semibold hover:shadow-lg hover:from-[#20BA5E] hover:to-[#0F6B4A] transition-all transform hover:scale-[1.02] active:scale-95"
          >
            <MessageCircle className="w-5 h-5" />
            {t('booking.chatOnWhatsapp') || 'Chat on WhatsApp'}
          </a>
        </div>

        {/* View My Combos Button */}
        <Link href="/my-combos"
          className="flex items-center justify-center gap-2 w-full py-3 bg-card border border-orange-200 dark:border-orange-800/30 text-orange-600 rounded-xl font-semibold hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
        >
          <Gift className="w-4 h-4" />
          {t('multiCity.viewMyCombos') || 'View My Combos'}
        </Link>

        {/* Trust Badge */}
        <div className="flex items-center justify-center gap-2 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30 rounded-xl">
          <Shield className="w-4 h-4 text-green-600" />
          <span className="text-xs text-green-700 dark:text-green-400 font-semibold">
            {t('booking.secureBadge') || '100% Secure • Encrypted • Verified'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white dark:bg-[#0f0f12] rounded-2xl max-w-2xl w-full border border-border shadow-2xl overflow-hidden animate-fade-in mx-auto" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-[#0f0f12] z-10 px-4 sm:px-6 py-3 sm:py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {step !== 'select-tours' && (
                <button
                  onClick={() => setStep(step === 'dates-travelers' ? 'select-tours' : step === 'summary-contact' ? 'dates-travelers' : 'select-tours')}
                  className="p-1.5 hover:bg-secondary rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-foreground">
                  {step === 'select-tours' ? (t('multiCity.title') || 'Multi-City Booking') :
                   step === 'dates-travelers' ? (t('multiCity.datesTitle') || 'Dates & Travelers') :
                   step === 'summary-contact' ? (t('multiCity.summaryTitle') || 'Summary & Contact') :
                   (t('multiCity.confirmation') || 'Confirmation')}
                </h2>
                <p className="text-xs text-muted-foreground hidden sm:block">
                  {step === 'select-tours' ? (t('multiCity.subtitle') || 'Pick 2-4 tours & save big') :
                   'Select dates and group sizes'}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-secondary rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicator */}
          {step !== 'confirmation' && (
            <div className="flex items-center gap-2 mt-3 sm:mt-4">
              {(['select-tours', 'dates-travelers', 'summary-contact'] as ComboStep[]).map((s, i) => {
                const stepIndex = ['select-tours', 'dates-travelers', 'summary-contact']
                const currentIdx = stepIndex.indexOf(step)
                const thisIdx = stepIndex.indexOf(s)
                const isComplete = currentIdx > thisIdx
                return (
                  <div key={s} className="flex items-center gap-2 flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                      s === step ? 'bg-orange-600 text-white ring-2 ring-orange-300 ring-offset-2' :
                      isComplete ? 'bg-green-500 text-white' : 'bg-secondary text-muted-foreground'
                    }`}>
                      {isComplete ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                    </div>
                    {i < 2 && (
                      <div className={`flex-1 h-0.5 rounded-full ${isComplete ? 'bg-green-500' : 'bg-border'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="px-4 sm:px-6 py-5 sm:py-6 max-h-[65vh] overflow-y-auto scrollbar-thin">
          {step === 'select-tours' && renderTourSelection()}
          {step === 'dates-travelers' && renderDatesTravelers()}
          {step === 'summary-contact' && renderSummaryContact()}
          {step === 'confirmation' && renderConfirmation()}
        </div>

        {/* Footer Buttons */}
        {step !== 'confirmation' && (
          <div className="sticky bottom-0 bg-white dark:bg-[#0f0f12] px-4 sm:px-6 py-3 sm:py-4 border-t border-border">
            <div className="flex items-center gap-3">
              {step === 'select-tours' ? (
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 border border-border rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary transition-all"
                >
                  {t('common.cancel') || 'Cancel'}
                </button>
              ) : null}

              <button
                onClick={() => {
                  if (step === 'select-tours' && totalTours >= 2) setStep('dates-travelers')
                  else if (step === 'dates-travelers' && allDatesFilled) setStep('summary-contact')
                  else if (step === 'summary-contact' && contactValid) handleSubmitBooking()
                }}
                disabled={
                  (step === 'select-tours' && totalTours < 2) ||
                  (step === 'dates-travelers' && !allDatesFilled) ||
                  (step === 'summary-contact' && (!contactValid || submitting))
                }
                className={`ml-auto flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  (step === 'select-tours' && totalTours < 2) ||
                  (step === 'dates-travelers' && !allDatesFilled) ||
                  (step === 'summary-contact' && (!contactValid || submitting))
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-600 to-orange-500 text-white hover:shadow-lg hover:from-orange-700 hover:to-orange-600 shadow-md'
                }`}
              >
                {step === 'select-tours' && (
                  <>{t('multiCity.continueToDates') || 'Continue to Dates'} <ChevronRight className="w-4 h-4" /></>
                )}
                {step === 'dates-travelers' && (
                  <>{t('multiCity.continueToSummary') || 'Continue to Summary'} <ChevronRight className="w-4 h-4" /></>
                )}
                {step === 'summary-contact' && (
                  <>{submitting ? (
                    <>{t('booking.processing') || 'Booking...'}</>
                  ) : (
                    <><Send className="w-4 h-4" /> {t('booking.completeBooking') || 'Complete Booking'}</>
                  )}</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Footer */}
        {step === 'confirmation' && (
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-border">
            <button onClick={onClose}
              className="w-full py-3 text-foreground font-semibold hover:bg-secondary rounded-xl transition-colors text-sm"
            >
              {t('booking.continueExploring') || 'Continue Exploring'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
