'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { useTranslation } from '@/lib/i18n-context'
import {
  ChevronRight, ChevronLeft, X, Check, MapPin, Calendar,
  Users, Bed, Sparkles, DollarSign, Compass, Sun, Mountain,
  Palmtree, Landmark, UtensilsCrossed, Shield, Send, Clock,
  TrendingUp, BadgePercent, ChevronDown, Mail
} from 'lucide-react'
import { useBookings } from '@/lib/booking-store'

interface BuildTourWizardProps {
  isOpen?: boolean
  onClose?: () => void
}

// Multi-currency support
const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'US Dollar', rate: 1 },
  { code: 'EUR', symbol: '€', label: 'Euro', rate: 0.92 },
  { code: 'GBP', symbol: '£', label: 'British Pound', rate: 0.79 },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee', rate: 83.5 },
]

// Suggested popular tour combinations
const POPULAR_TOURS = [
  { id: 'golden-triangle', name: 'Golden Triangle', destinations: ['delhi', 'agra', 'jaipur'], duration: 7, style: 'cultural', accommodation: 'premium', description: 'Delhi → Agra → Jaipur — India\'s iconic route', price: 2800, popularity: 95 },
  { id: 'kerala-backwaters', name: 'Kerala Backwaters', destinations: ['kerala'], duration: 5, style: 'relaxation', accommodation: 'luxury', description: 'Houseboat cruise & Ayurvedic spa retreat', price: 2200, popularity: 90 },
  { id: 'himalayan-trek', name: 'Himalayan Adventure', destinations: ['himachal'], duration: 10, style: 'adventure', accommodation: 'standard', description: 'Trekking through the majestic Himalayas', price: 3200, popularity: 88 },
  { id: 'spiritual-varanasi', name: 'Spiritual Journey', destinations: ['varanasi'], duration: 4, style: 'cultural', accommodation: 'standard', description: 'Ganga Aarti, temples & spiritual immersion', price: 1400, popularity: 85 },
]

const TRAVEL_STYLES = [
  { id: 'cultural', label: 'Cultural', icon: Landmark, desc: 'History & heritage', color: 'orange' },
  { id: 'adventure', label: 'Adventure', icon: Mountain, desc: 'Trekking & outdoors', color: 'green' },
  { id: 'relaxation', label: 'Wellness', icon: Sun, desc: 'Spa & relaxation', color: 'yellow' },
  { id: 'beach', label: 'Beach', icon: Palmtree, desc: 'Coastal escapes', color: 'blue' },
  { id: 'food', label: 'Food & Culinary', icon: UtensilsCrossed, desc: 'Cooking & tasting', color: 'red' },
]

const DESTINATIONS = [
  { id: 'delhi', name: 'Delhi', desc: 'Capital city', icon: '🏛️' },
  { id: 'agra', name: 'Agra', desc: 'Taj Mahal', icon: '🕌' },
  { id: 'jaipur', name: 'Jaipur', desc: 'Pink City', icon: '🏰' },
  { id: 'udaipur', name: 'Udaipur', desc: 'Lake City', icon: '🌊' },
  { id: 'varanasi', name: 'Varanasi', desc: 'Spiritual', icon: '🪔' },
  { id: 'kerala', name: 'Kerala', desc: 'Backwaters', icon: '🌴' },
  { id: 'goa', name: 'Goa', desc: 'Beaches', icon: '🏖️' },
  { id: 'himachal', name: 'Himalayas', desc: 'Mountains', icon: '🏔️' },
]

const ACCOMMODATIONS = [
  { id: 'budget', name: 'Budget', description: '3★ Hotels', icon: '🏨', priceMultiplier: 0.7 },
  { id: 'standard', name: 'Standard', description: '4★ Hotels', icon: '🏩', priceMultiplier: 1.0 },
  { id: 'premium', name: 'Premium', description: '5★ Hotels', icon: '⭐', priceMultiplier: 1.5 },
  { id: 'luxury', name: 'Luxury', description: 'Palace & Heritage', icon: '👑', priceMultiplier: 2.2 },
]

const ACTIVITIES = [
  { id: 'cooking', label: 'Cooking Class', icon: '🍳', price: 50 },
  { id: 'yoga', label: 'Yoga Session', icon: '🧘', price: 30 },
  { id: 'safari', label: 'Wildlife Safari', icon: '🐯', price: 80 },
  { id: 'cruise', label: 'Sunset Cruise', icon: '⛵', price: 60 },
  { id: 'spa', label: 'Ayurvedic Spa', icon: '💆', price: 70 },
  { id: 'trek', label: 'Guided Trek', icon: '🥾', price: 90 },
  { id: 'shopping', label: 'Market Tour', icon: '🛍️', price: 0 },
  { id: 'cultural', label: 'Folk Dance Show', icon: '💃', price: 40 },
]

const BASE_PRICE_PER_DAY = 150

const STEP_LABELS = (t: (path: string) => string) => [
  t('wizard.step1'),
  t('wizard.step2'),
  t('wizard.step3'),
  t('wizard.step4'),
  t('wizard.step5'),
]

function convertPrice(usdPrice: number, toCurrency: typeof CURRENCIES[0]) {
  return Math.round(usdPrice * toCurrency.rate)
}

// Icon color map for dynamic tailwind classes
const ICON_COLORS: Record<string, string> = {
  orange: 'bg-orange-100 dark:bg-orange-900/20 text-orange-600',
  green: 'bg-green-100 dark:bg-green-900/20 text-green-600',
  yellow: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600',
  blue: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600',
  red: 'bg-red-100 dark:bg-red-900/20 text-red-600',
}

export default function BuildTourWizard({ isOpen = true, onClose }: BuildTourWizardProps) {
  const { t } = useTranslation()
  const { addBooking } = useBookings()
  const [step, setStep] = useState(1)
  const [duration, setDuration] = useState(5)
  const [travelers, setTravelers] = useState(2)
  const [travelStyle, setTravelStyle] = useState('cultural')
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>(['agra'])
  const [selectedAccommodation, setSelectedAccommodation] = useState('standard')
  const [selectedActivities, setSelectedActivities] = useState<string[]>([])
  const [showSuccess, setShowSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currency, setCurrency] = useState(CURRENCIES[0])
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false)
  const currencyRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // Close currency picker on outside click
  useEffect(() => {
    if (!showCurrencyPicker) return
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setShowCurrencyPicker(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showCurrencyPicker])

  // Scroll content to top on step change
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const toggleDestination = (id: string) => {
    setSelectedDestinations(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    )
  }

  const toggleActivity = (id: string) => {
    setSelectedActivities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    )
  }

  // Real-time price calculation
  const estimatedPrice = useMemo(() => {
    const styleMultiplier = travelStyle === 'adventure' ? 1.2 : travelStyle === 'relaxation' ? 1.3 : 1.0
    const accMultiplier = ACCOMMODATIONS.find(a => a.id === selectedAccommodation)?.priceMultiplier || 1.0
    const destMultiplier = 1 + (selectedDestinations.length * 0.1)
    const activitiesCost = selectedActivities.reduce((sum, id) => {
      const act = ACTIVITIES.find(a => a.id === id)
      return sum + (act?.price || 0)
    }, 0)

    const base = BASE_PRICE_PER_DAY * duration * travelers
    const total = base * styleMultiplier * accMultiplier * destMultiplier + activitiesCost * travelers
    return Math.round(total)
  }, [duration, travelers, travelStyle, selectedDestinations, selectedAccommodation, selectedActivities])

  const handleNext = () => {
    if (step < 5) setStep(step + 1)
  }

  const handlePrev = () => {
    if (step > 1) setStep(step - 1)
  }

  const [guestEmail, setGuestEmail] = useState('')

  const handleSubmit = () => {
    setIsSubmitting(true)
    const destNames = selectedDestinations.map(id => DESTINATIONS.find(d => d.id === id)?.name || id).join(', ')
    const styleName = TRAVEL_STYLES.find(s => s.id === travelStyle)?.label || travelStyle
    const accName = ACCOMMODATIONS.find(a => a.id === selectedAccommodation)?.name || selectedAccommodation
    const activityNames = selectedActivities.map(id => ACTIVITIES.find(a => a.id === id)?.label || id).join(', ')
    const bookingRef = `CUSTOM-${Date.now().toString(36).toUpperCase()}`

    addBooking({
      bookingRef,
      clientName: 'Guest (Custom Tour)',
      clientEmail: guestEmail,
      clientPhone: '',
      country: '',
      tour: `${duration}-Day ${styleName} Tour — ${destNames}`,
      destination: destNames,
      requestedDate: new Date().toISOString().split('T')[0],
      groupSize: travelers,
      amount: estimatedPrice,
      accommodation: accName.toLowerCase(),
      dietaryPreferences: [],
      pickup: '',
      specialRequests: `Style: ${styleName}, Destinations: ${destNames}, Activities: ${activityNames || 'None'}`,
      emergencyContact: '',
      paymentMethod: 'none',
      notes: `Custom tour: ${duration} days, ${travelers} travelers, ${accName} accommodation`,
      source: 'website',
    })

    // Trigger email notifications (fire-and-forget — won't block UI)
    fetch('/api/email/notification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: guestEmail ? 'both' : 'admin_alert',
        guestEmail: guestEmail || undefined,
        bookingRef,
        tourName: `${duration}-Day ${styleName} Tour — ${destNames}`,
        duration,
        travelers,
        destinations: destNames,
        style: styleName,
        accommodation: accName,
        activities: activityNames || 'None',
        estimatedPrice,
        currency: currency.code,
        submittedAt: new Date().toLocaleString(),
      }),
    }).catch(() => {})

    setTimeout(() => {
      setIsSubmitting(false)
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        setStep(1)
        setSelectedActivities([])
        setSelectedDestinations(['agra'])
        setSelectedAccommodation('standard')
        setTravelStyle('cultural')
        setDuration(5)
        setTravelers(2)
        setGuestEmail('')
        onClose?.()
      }, 4000)
    }, 800)
  }

  if (!isOpen) return null

  // --------------- SUCCESS SCREEN ---------------
  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 p-4">
        <div className="relative bg-white/90 dark:bg-[#0f0f12]/95 backdrop-blur-xl rounded-3xl p-8 sm:p-10 max-w-md w-full text-center space-y-5 border border-white/20 dark:border-white/5 shadow-2xl animate-fade-in-up">
          {/* Decorative gradient orbs */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex justify-center relative">
            <div              className="w-20 h-20 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 rounded-full flex items-center justify-center animate-bounce shadow-lg shadow-orange-500/30">
              <Check className="w-10 h-10 text-white" />
            </div>
            <Sparkles className="w-5 h-5 text-yellow-400 absolute -top-1 -right-1 animate-pulse drop-shadow-lg" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            {t('wizard.tourPlanCreated')}
          </h2>
          <p className="text-muted-foreground">
            {t('wizard.tourPlanReady', { duration: duration, travelers: travelers })}
          </p>
          <div className="bg-white/70 dark:bg-white/5 backdrop-blur-sm border border-orange-200/50 dark:border-orange-800/20 rounded-2xl p-5 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">{t('wizard.destinations')}</span><span className="font-semibold text-foreground">{selectedDestinations.length} cities</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">{t('wizard.style')}</span><span className="font-semibold text-foreground capitalize">{travelStyle}</span></div>
            <div className="border-t border-orange-200/30 dark:border-orange-800/20 pt-2 flex justify-between items-center">
              <span className="text-muted-foreground">{t('wizard.estimatedTotal')}</span>
              <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                {currency.symbol}{convertPrice(estimatedPrice, currency).toLocaleString()}
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground/70">{t('wizard.tourSaved')}</p>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3 animate-spin" />
            {t('wizard.closingAuto')}
          </div>
        </div>
      </div>
    )
  }

  const canProceed = () => {
    switch (step) {
      case 1: return duration > 0 && travelers > 0
      case 2: return true
      case 3: return selectedDestinations.length > 0
      case 4: return true
      case 5: return true
      default: return false
    }
  }

  // --------------- MAIN WIZARD ---------------
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div
        className="relative bg-white/95 dark:bg-[#0f0f12]/95 backdrop-blur-xl rounded-3xl max-w-2xl w-full border border-white/10 dark:border-white/5 shadow-2xl shadow-orange-500/5 overflow-hidden animate-fade-in-up max-h-[95vh] sm:max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Decorative gradient orbs */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* ===== HEADER ===== */}
        <div className="relative px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-border/50 bg-gradient-to-r from-orange-50/40 to-yellow-50/40 dark:from-orange-950/10 dark:to-yellow-950/10 flex-shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground flex items-center gap-2">
                <span className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  {t('wizard.title')}
                </span>
                <span className="hidden sm:inline text-[10px] font-normal text-muted-foreground bg-card border border-border px-2 py-0.5 rounded-full">
                  {step}/5
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                <span>{STEP_LABELS(t)[step - 1]}</span>
                <span className="hidden sm:inline text-muted-foreground/40">•</span>
                <span className="hidden sm:inline text-muted-foreground/60 text-[11px]">{t('wizard.subtitle')}</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              {/* Currency Selector */}
              <div className="relative" ref={currencyRef}>
                <button
                  onClick={() => setShowCurrencyPicker(!showCurrencyPicker)}
                  className="flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/70 dark:bg-secondary/80 border border-border/60 text-[11px] sm:text-xs font-semibold text-foreground hover:bg-white dark:hover:bg-secondary transition-all active:scale-95"
                >
                  <DollarSign className="w-3 h-3" />
                  {currency.code}
                  <ChevronDown className={`w-2.5 h-2.5 transition-transform duration-200 ${showCurrencyPicker ? 'rotate-180' : ''}`} />
                </button>
                {showCurrencyPicker && (
                  <div className="absolute right-0 top-full mt-1.5 bg-card/95 backdrop-blur-xl border border-border/60 rounded-xl shadow-xl shadow-black/10 z-50 py-1 w-36 animate-fade-in">
                    {CURRENCIES.map(c => (
                      <button
                        key={c.code}
                        onClick={() => { setCurrency(c); setShowCurrencyPicker(false) }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition-all hover:bg-secondary/80 ${
                          currency.code === c.code
                            ? 'bg-orange-50 dark:bg-orange-900/15 text-orange-600 font-semibold'
                            : 'text-foreground'
                        }`}
                      >
                        <span className="text-sm w-5 text-center">{c.symbol}</span>
                        <span>{c.code}</span>
                        <span className="text-[10px] text-muted-foreground ml-auto">{c.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-1.5 sm:p-2 rounded-xl hover:bg-white/60 dark:hover:bg-secondary/80 transition-all active:scale-90 group"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            </div>
          </div>

          {/* Step Progress */}
          <div className="flex items-center gap-1.5 sm:gap-2 mt-4 sm:mt-5">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className="flex items-center gap-1.5 sm:gap-2 flex-1">
                <div
                  className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all duration-500 ${
                    step === s
                      ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white ring-2 ring-orange-300/50 ring-offset-2 ring-offset-background scale-110 shadow-lg shadow-orange-500/20'
                      : step > s
                      ? 'bg-gradient-to-br from-green-400 to-green-500 text-white shadow-md'
                      : 'bg-secondary/70 text-muted-foreground'
                  }`}
                >
                  {step > s ? <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : s}
                  {step === s && (
                    <span className="absolute inset-0 rounded-full animate-ping bg-orange-400/20" />
                  )}
                </div>
                {s < 5 && (
                  <div
                    className={`flex-1 h-0.5 sm:h-1 rounded-full transition-all duration-500 ${
                      step > s ? 'bg-gradient-to-r from-green-400 to-green-500' : 'bg-border/50'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          {/* Step labels (hidden on very small screens) */}
          <div className="hidden sm:flex items-center justify-between mt-1.5 px-0.5">
            {STEP_LABELS(t).map((label, i) => (
              <span
                key={i}
                className={`text-[8px] lg:text-[9px] font-medium transition-colors duration-300 ${
                  step === i + 1 ? 'text-orange-600' : step > i + 1 ? 'text-green-500' : 'text-muted-foreground/50'
                }`}
              >
                {label.split(' & ')[0]}
              </span>
            ))}
          </div>
        </div>

        {/* ===== CONTENT ===== */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto scrollbar-thin px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8"
          style={{ maxHeight: 'calc(100vh - 280px)' }}
        >
          {/* STEP 1: Duration & Travelers */}
          {step === 1 && (
            <div className="space-y-5 sm:space-y-6 animate-fade-in-up">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/20 dark:to-amber-900/20 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">{t('wizard.howLong')}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{t('wizard.durationDesc')}</p>
                </div>
              </div>

              {/* Duration Slider */}
              <div className="bg-white/50 dark:bg-white/[0.03] backdrop-blur-sm border border-border/50 rounded-2xl p-4 sm:p-5 hover:border-orange-200/50 dark:hover:border-orange-800/20 transition-all duration-300 group">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs sm:text-sm font-semibold text-foreground">{t('wizard.duration')}</label>
                  <span className="text-base sm:text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                    {duration} {duration === 1 ? t('wizard.day') : t('wizard.days')}
                  </span>
                </div>
                <input
                  type="range" min="1" max="21" value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full h-2 bg-secondary/70 rounded-full appearance-none cursor-pointer accent-orange-500 group-hover:accent-orange-600 transition-all"
                />
                <div className="flex justify-between mt-2">
                  <span className="text-[10px] text-muted-foreground">1 Day</span>
                  <span className="text-[10px] text-muted-foreground">7 Days</span>
                  <span className="text-[10px] text-muted-foreground">21 Days</span>
                </div>
              </div>

              {/* Travelers */}
              <div className="bg-white/50 dark:bg-white/[0.03] backdrop-blur-sm border border-border/50 rounded-2xl p-4 sm:p-5 hover:border-orange-200/50 dark:hover:border-orange-800/20 transition-all duration-300">
                <label className="block text-xs sm:text-sm font-semibold text-foreground mb-3">
                  {t('wizard.numberOfTravelers')}
                </label>
                <div className="flex items-center gap-3 sm:gap-4">
                  <button
                    onClick={() => setTravelers(Math.max(1, travelers - 1))}
                    disabled={travelers <= 1}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/15 dark:to-amber-900/15 border border-orange-200/50 dark:border-orange-800/20 hover:border-orange-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-lg font-bold text-orange-600 active:scale-90 flex items-center justify-center shadow-sm"
                  >
                    −
                  </button>
                  <div className="flex-1 text-center py-2.5 sm:py-3 bg-gradient-to-r from-orange-50/50 to-yellow-50/50 dark:from-orange-900/10 dark:to-yellow-900/10 rounded-xl font-bold text-foreground text-base sm:text-lg border border-orange-200/40 dark:border-orange-800/20 shadow-sm">
                    <span className="text-2xl sm:text-3xl text-orange-600">{travelers}</span>
                    <span className="ml-1.5 text-xs sm:text-sm text-muted-foreground font-normal">
                      {travelers === 1 ? t('wizard.day').replace('Day', 'Traveler') : t('wizard.days').replace('Days', 'Travelers')}
                    </span>
                  </div>
                  <button
                    onClick={() => setTravelers(travelers + 1)}
                    disabled={travelers >= 20}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/15 dark:to-amber-900/15 border border-orange-200/50 dark:border-orange-800/20 hover:border-orange-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-lg font-bold text-orange-600 active:scale-90 flex items-center justify-center shadow-sm"
                  >
                    +
                  </button>
                </div>
                {travelers >= 20 && (
                  <p className="text-[10px] text-orange-600 mt-1.5 text-center">Max 20 travelers per booking</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Travel Style */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in-up">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">{t('wizard.travelStyle')}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{t('wizard.styleDesc')}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {TRAVEL_STYLES.map(style => {
                  const Icon = style.icon
                  const isSelected = travelStyle === style.id
                  const iconColor = ICON_COLORS[style.color] || 'bg-secondary text-foreground'
                  return (
                    <button
                      key={style.id}
                      onClick={() => setTravelStyle(style.id)}
                      className={`p-3 sm:p-4 rounded-2xl border-2 text-center transition-all duration-200 ${
                        isSelected
                          ? 'border-orange-500 bg-gradient-to-b from-orange-50 to-white dark:from-orange-900/20 dark:to-[#0f0f12] shadow-lg shadow-orange-500/10 -translate-y-0.5'
                          : 'border-border/50 bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm hover:border-orange-300/50 hover:shadow-md hover:-translate-y-0.5'
                      }`}
                    >
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${iconColor} flex items-center justify-center mx-auto mb-2 sm:mb-3 transition-transform duration-200 ${isSelected ? 'scale-110' : ''}`}>
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <div className="font-semibold text-foreground text-[11px] sm:text-sm">{style.label}</div>
                      <div className="text-[9px] sm:text-xs text-muted-foreground mt-0.5 hidden sm:block">{style.desc}</div>
                      {isSelected && (
                        <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-1 text-[9px] sm:text-[10px] text-orange-600 font-semibold">
                          <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span>Selected</span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Destinations */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in-up">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-blue-100 to-sky-100 dark:from-blue-900/20 dark:to-sky-900/20 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">{t('wizard.chooseDestinations')}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {t('wizard.destinationsDesc')}
                    <span className="ml-1.5 text-orange-600 font-semibold">({selectedDestinations.length} selected)</span>
                  </p>
                </div>
              </div>

              {/* Popular combos */}
              <div className="bg-gradient-to-br from-orange-50/80 to-amber-50/80 dark:from-orange-950/15 dark:to-amber-950/15 backdrop-blur-sm border border-orange-200/40 dark:border-orange-800/20 rounded-2xl p-3 sm:p-4">
                <div className="flex items-center gap-1.5 sm:gap-2 mb-2.5 sm:mb-3">
                  <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-500" />
                  <span className="text-xs sm:text-sm font-semibold text-foreground">{t('wizard.popularCombos')}</span>
                  <BadgePercent className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-400" />
                  <span className="text-[9px] sm:text-[10px] text-orange-600 font-medium bg-orange-100 dark:bg-orange-900/20 px-1.5 py-0.5 rounded-full">{t('wizard.bestValue')}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                  {POPULAR_TOURS.map(tour => (
                    <button
                      key={tour.id}
                      onClick={() => {
                        setSelectedDestinations(tour.destinations)
                        setDuration(tour.duration)
                        setTravelStyle(tour.style)
                        setSelectedAccommodation(tour.accommodation)
                      }}
                      className="flex items-start gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-white/60 dark:bg-white/[0.03] backdrop-blur-sm border border-orange-200/30 dark:border-orange-800/15 hover:border-orange-400/50 hover:shadow-md hover:-translate-y-0.5 transition-all text-left group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-foreground text-xs sm:text-sm group-hover:text-orange-600 transition-colors">{tour.name}</div>
                        <div className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{tour.description}</div>
                        <div className="flex items-center gap-1.5 sm:gap-2 mt-1 text-[9px] sm:text-[10px] text-muted-foreground">
                          <span>{tour.duration} days</span>
                          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                          <span>❤️ {tour.popularity}%</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                        <span className="text-xs sm:text-sm font-bold text-orange-600">{currency.symbol}{convertPrice(tour.price, currency).toLocaleString()}</span>
                        <span className="text-[8px] sm:text-[10px] text-green-600 font-medium whitespace-nowrap">Quick Apply →</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Destination Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {DESTINATIONS.map(dest => {
                  const isSelected = selectedDestinations.includes(dest.id)
                  return (
                    <button
                      key={dest.id}
                      onClick={() => toggleDestination(dest.id)}
                      className={`p-3 sm:p-4 rounded-2xl border-2 text-center transition-all duration-200 ${
                        isSelected
                          ? 'border-orange-500 bg-gradient-to-b from-orange-50 to-white dark:from-orange-900/20 dark:to-[#0f0f12] shadow-lg shadow-orange-500/10 -translate-y-0.5'
                          : 'border-border/50 bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm hover:border-orange-300/50 hover:shadow-md hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="text-2xl sm:text-3xl mb-1.5 sm:mb-2">{dest.icon}</div>
                      <div className="font-semibold text-foreground text-xs sm:text-sm">{dest.name}</div>
                      <div className="text-[9px] sm:text-[10px] text-muted-foreground">{dest.desc}</div>
                      {isSelected && (
                        <div className="mt-1.5 sm:mt-2 w-5 h-5 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center mx-auto shadow-sm">
                          <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Accommodation */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in-up">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/20 dark:to-violet-900/20 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Bed className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">{t('wizard.chooseAccommodation')}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{t('wizard.accommodationDesc')}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {ACCOMMODATIONS.map(acc => {
                  const isSelected = selectedAccommodation === acc.id
                  return (
                    <button
                      key={acc.id}
                      onClick={() => setSelectedAccommodation(acc.id)}
                      className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 ${
                        isSelected
                          ? 'border-orange-500 bg-gradient-to-b from-orange-50 to-white dark:from-orange-900/20 dark:to-[#0f0f12] shadow-lg shadow-orange-500/10 -translate-y-0.5'
                          : 'border-border/50 bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm hover:border-orange-300/50 hover:shadow-md hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-2 sm:gap-3">
                          <div className="text-2xl sm:text-3xl">{acc.icon}</div>
                          <div className="text-left">
                            <div className="font-semibold text-foreground text-sm sm:text-base">{acc.name}</div>
                            <div className="text-xs sm:text-sm text-muted-foreground">{acc.description}</div>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                            <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="mt-2.5 sm:mt-3 flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground bg-white/50 dark:bg-white/[0.02] rounded-lg px-2.5 py-1.5 sm:py-1">
                        <DollarSign className="w-3 h-3" />
                        <span>Price multiplier: <strong className="text-foreground">{acc.priceMultiplier}x</strong></span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 5: Activities & Review */}
          {step === 5 && (
            <div className="space-y-5 animate-fade-in-up">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/20 dark:to-amber-900/20 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-foreground">{t('wizard.addActivities')}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{t('wizard.activitiesDesc')}</p>
                </div>
              </div>

              {/* Email for confirmation */}
              <div className="bg-white/50 dark:bg-white/[0.03] backdrop-blur-sm border border-border/50 rounded-2xl p-4 sm:p-5 hover:border-orange-200/50 dark:hover:border-orange-800/20 transition-all duration-300">
                <label className="block text-xs sm:text-sm font-semibold text-foreground mb-2">
                  {t('wizard.emailForConfirmation')} <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-white/70 dark:bg-secondary/50 border border-border/60 text-foreground text-xs sm:text-sm placeholder-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 transition-all"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {guestEmail ? 'We\'ll send you a confirmation email' : 'Enter your email to receive a confirmation'}
                </p>
              </div>

              {/* Activity chips */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {ACTIVITIES.map(act => {
                  const isSelected = selectedActivities.includes(act.id)
                  return (
                    <button
                      key={act.id}
                      onClick={() => toggleActivity(act.id)}
                      className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 border ${
                        isSelected
                          ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white border-orange-600 shadow-md shadow-orange-500/20 active:scale-95'
                          : 'bg-white/50 dark:bg-white/[0.03] backdrop-blur-sm text-foreground border-border/50 hover:border-orange-300/50 hover:bg-orange-50/50 dark:hover:bg-orange-900/10 hover:shadow-sm active:scale-95'
                      }`}
                    >
                      <span className="mr-1">{act.icon}</span>
                      {act.label}
                      {act.price > 0 && (
                        <span className="ml-1 opacity-70 text-[10px] sm:text-xs">
                          +{currency.symbol}{convertPrice(act.price, currency)}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Price Summary Card */}
              <div className="bg-gradient-to-br from-orange-50/80 to-amber-50/80 dark:from-orange-950/15 dark:to-amber-950/15 backdrop-blur-sm border border-orange-200/40 dark:border-orange-800/20 rounded-2xl p-4 sm:p-6 space-y-3 shadow-md">
                <h4 className="font-bold text-foreground flex items-center gap-2 text-sm sm:text-base">
                  <DollarSign className="w-4 h-4 text-orange-500" />
                  {t('wizard.priceEstimate')}
                  <span className="text-[10px] font-normal text-muted-foreground ml-auto">{currency.code}</span>
                </h4>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Base ({duration} days × {travelers} travelers)</span>
                    <span className="font-medium text-foreground">{currency.symbol}{convertPrice(BASE_PRICE_PER_DAY * duration * travelers, currency).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Style multiplier ({STEP_LABELS(t)[1].toLowerCase()})</span>
                    <span className="font-medium text-foreground">{(travelStyle === 'adventure' ? 1.2 : travelStyle === 'relaxation' ? 1.3 : 1.0).toFixed(1)}x</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Accommodation ({ACCOMMODATIONS.find(a => a.id === selectedAccommodation)?.name})</span>
                    <span className="font-medium text-foreground">{ACCOMMODATIONS.find(a => a.id === selectedAccommodation)?.priceMultiplier.toFixed(1)}x</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Destinations ({selectedDestinations.length})</span>
                    <span className="font-medium text-foreground">{(1 + selectedDestinations.length * 0.1).toFixed(1)}x</span>
                  </div>
                  {selectedActivities.length > 0 && (
                    <div className="flex justify-between py-1">
                      <span className="text-muted-foreground">Activities ({selectedActivities.length})</span>
                      <span className="font-medium text-foreground">+{currency.symbol}{convertPrice(selectedActivities.reduce((sum, id) => sum + (ACTIVITIES.find(a => a.id === id)?.price || 0), 0) * travelers, currency).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t border-orange-200/40 dark:border-orange-800/20 pt-3 flex justify-between items-center">
                    <span className="font-bold text-foreground text-sm sm:text-base">{t('wizard.estimatedTotal')}</span>
                    <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                      {currency.symbol}{convertPrice(estimatedPrice, currency).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trust badge */}
              <div className="flex items-center gap-2 p-3 bg-green-50/80 dark:bg-green-900/10 backdrop-blur-sm border border-green-200/40 dark:border-green-800/20 rounded-xl text-[10px] sm:text-xs text-green-700 dark:text-green-400">
                <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                Showing prices in <strong>{currency.code}</strong> — no payment needed yet
              </div>
            </div>
          )}
        </div>

        {/* ===== FOOTER ===== */}
        <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 border-t border-border/50 bg-gradient-to-b from-transparent to-secondary/10 flex-shrink-0">
          <button
            onClick={handlePrev}
            disabled={step === 1}
            className={`flex items-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-semibold transition-all text-xs sm:text-sm ${
              step === 1
                ? 'bg-muted/50 text-muted-foreground/50 cursor-not-allowed'
                : 'bg-white/60 dark:bg-secondary/60 border border-border/60 text-foreground hover:bg-white dark:hover:bg-secondary active:scale-95 shadow-sm'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{t('wizard.back')}</span>
          </button>

          <div className="ml-auto">
            {step < 5 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex items-center gap-1 sm:gap-1.5 px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl font-semibold hover:from-orange-700 hover:to-amber-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs sm:text-sm active:scale-95 shadow-lg shadow-orange-600/20"
              >
                <span>{t('wizard.next')}</span>
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-1 sm:gap-1.5 px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl font-semibold hover:from-orange-700 hover:to-amber-700 disabled:opacity-50 transition-all text-xs sm:text-sm active:scale-95 shadow-lg shadow-orange-600/20"
              >
                {isSubmitting ? (
                  <><Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> {t('wizard.creating')}</>
                ) : (
                  <><Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {t('wizard.createTour')}</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
