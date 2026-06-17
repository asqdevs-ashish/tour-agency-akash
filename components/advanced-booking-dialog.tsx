'use client'

import { useState, useCallback } from 'react'
import { X, MessageCircle, CheckCircle, CreditCard, User, Mail, Phone, UtensilsCrossed, Plane, Shield, Sparkles, Send } from 'lucide-react'
import PayPalButtonWrapper from '@/components/paypal-button'
import { useBookings } from '@/lib/booking-store'
import { useTranslation } from '@/lib/i18n-context'

interface AdvancedBookingDialogProps {
  isOpen?: boolean
  onClose?: () => void
  tourName?: string
  selectedDate?: Date
  groupSize?: number
  pricePerPerson?: number
  totalAmount?: number
}

type BookingStep = 'details' | 'preferences' | 'payment' | 'confirmation'

interface FormData {
  fullName: string
  email: string
  phone: string
  country: string
  specialRequests: string
  dietaryPreferences: string[]
  accommodation: 'standard' | 'premium' | 'luxury'
  pickup: string
  emergencyContact: string
}

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'Halal', 'Gluten-Free', 'No Preference']
const COUNTRIES = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Italy', 'Spain', 'Japan', 'Brazil', 'India', 'Other']

export default function AdvancedBookingDialog({
  isOpen = false,
  onClose,
  tourName = 'Taj Mahal Premium Tour',
  selectedDate,
  groupSize = 2,
  pricePerPerson = 1299,
  totalAmount = 2598,
}: AdvancedBookingDialogProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState<BookingStep>('details')
  const [form, setForm] = useState<FormData>({
    fullName: '', email: '', phone: '', country: '',
    specialRequests: '', dietaryPreferences: [],
    accommodation: 'standard', pickup: '', emergencyContact: '',
  })
  const [paypalSuccess, setPaypalSuccess] = useState(false)
  const [confirmedBookingRef, setConfirmedBookingRef] = useState('')
  const { addBooking } = useBookings()

  const handleConfirmBooking = useCallback(() => {
    // Save booking to shared store
    const destMatch = tourName.match(/in (.+)$/i) || tourName.match(/^(.+?)( Tour| Premium| Luxury| Adventure| Journey| Retreat| Experience)/i)
    const destination = destMatch ? destMatch[1].trim() : tourName.split(' ').slice(0, 2).join(' ')
    
    const bookingRef = `INDT-${Date.now().toString(36).toUpperCase()}`
    setConfirmedBookingRef(bookingRef)
    
    addBooking({
      bookingRef,
      clientName: form.fullName,
      clientEmail: form.email,
      clientPhone: form.phone,
      country: form.country,
      tour: tourName,
      destination,
      requestedDate: selectedDate?.toISOString().split('T')[0] || '',
      groupSize,
      amount: totalAmount,
      accommodation: form.accommodation,
      dietaryPreferences: form.dietaryPreferences,
      pickup: form.pickup,
      specialRequests: form.specialRequests,
      emergencyContact: form.emergencyContact,
      paymentMethod: paypalSuccess ? 'paypal' : 'whatsapp',
      notes: form.specialRequests,
      source: 'website',
    })
    
    setStep('confirmation')
  }, [form, tourName, selectedDate, groupSize, totalAmount, paypalSuccess, addBooking])

  if (!isOpen) return null

  const updateForm = (key: keyof FormData, value: any) => setForm(prev => ({ ...prev, [key]: value }))

  const toggleDietary = (item: string) => {
    setForm(prev => ({
      ...prev,
      dietaryPreferences: prev.dietaryPreferences.includes(item)
        ? prev.dietaryPreferences.filter(d => d !== item)
        : [...prev.dietaryPreferences, item]
    }))
  }

  const validateStep1 = () => form.fullName.length > 0 && form.email.length > 0 && form.phone.length > 0

  const formatDate = () => selectedDate
    ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    : 'Date TBD'

  const getWhatsAppMessage = () => {
    const msg = `🆕 *New Booking Request* 🆕\n\n` +
      `📋 Ref: INDT-${Date.now().toString(36).toUpperCase()}\n` +
      `👤 Name: ${form.fullName}\n` +
      `📧 Email: ${form.email}\n` +
      `📞 Phone: ${form.phone}\n` +
      `🌍 Country: ${form.country}\n` +
      `🗺️ Tour: ${tourName}\n` +
      `📅 Date: ${formatDate()}\n` +
      `👥 Travelers: ${groupSize}\n` +
      `🛏️ Accommodation: ${form.accommodation}\n` +
      `💰 Total: $${totalAmount.toLocaleString()}\n` +
      `📝 Notes: ${form.specialRequests || 'None'}`

    return encodeURIComponent(msg)
  }

  const renderStepIndicator = () => (
    <div className="flex items-center gap-2 mb-6">
      {(['details', 'preferences', 'payment', 'confirmation'] as BookingStep[]).map((s, i) => (
        <div key={s} className="flex items-center gap-2 flex-1">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
            step === s ? 'bg-orange-600 text-white ring-2 ring-orange-300 ring-offset-2' :
            ['details', 'preferences', 'payment'].indexOf(step) > i ? 'bg-green-500 text-white' : 'bg-secondary text-muted-foreground'
          }`}>
            {['details', 'preferences', 'payment', 'confirmation'].indexOf(step) > i ? <CheckCircle className="w-4 h-4" /> : i + 1}
          </div>
          <div className={`text-xs font-medium hidden sm:block ${step === s ? 'text-foreground' : 'text-muted-foreground'}`}>
            {s === 'details' ? 'Details' : s === 'preferences' ? 'Preferences' : s === 'payment' ? 'Payment' : 'Confirm'}
          </div>
          {i < 3 && <div className="flex-1 h-px bg-border" />}
        </div>
      ))}
    </div>
  )

  const renderDetailsForm = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-foreground">{t('booking.yourDetails')}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.fullName')} *</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" value={form.fullName} onChange={e => updateForm('fullName', e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.email')} *</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)}
              placeholder="email@example.com"
              className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.phone')} *</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value)}
              placeholder="+1 (555) 123-4567"
              className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.country')}</label>
          <select value={form.country} onChange={e => updateForm('country', e.target.value)}
            className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">{t('booking.selectCountry')}</option>
            {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">{t('booking.emergencyContact')}</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="tel" value={form.emergencyContact} onChange={e => updateForm('emergencyContact', e.target.value)}
              placeholder="Emergency number"
              className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
          </div>
        </div>
      </div>
    </div>
  )

  const renderPreferencesForm = () => (
    <div className="space-y-5">
      <h3 className="text-lg font-bold text-foreground">{t('booking.yourPreferences')}</h3>

      {/* Dietary */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-2 flex items-center gap-1.5">
          <UtensilsCrossed className="w-3.5 h-3.5" /> {t('booking.dietaryPreferences')}
        </label>
        <div className="flex flex-wrap gap-2">
          {DIETARY_OPTIONS.map(opt => (
            <button key={opt} onClick={() => toggleDietary(opt)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                form.dietaryPreferences.includes(opt)
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-secondary text-foreground hover:bg-secondary/80 border border-border'
              }`}
            >{opt}</button>
          ))}
        </div>
      </div>

      {/* Accommodation */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">{t('booking.accommodation')}</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'standard', label: 'Standard', desc: '3★ Hotels', icon: '🏨' },
            { id: 'premium', label: 'Premium', desc: '4★ Hotels', icon: '🏩' },
            { id: 'luxury', label: 'Luxury', desc: '5★ Resorts', icon: '👑' },
          ].map(acc => (
            <button key={acc.id} onClick={() => updateForm('accommodation', acc.id)}
              className={`p-3 rounded-xl border-2 text-center transition-all ${
                form.accommodation === acc.id ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-border bg-secondary/50 hover:border-primary/30'
              }`}
            >
              <div className="text-xl mb-1">{acc.icon}</div>
              <div className="text-xs font-semibold text-foreground">{acc.label}</div>
              <div className="text-[10px] text-muted-foreground">{acc.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Pickup */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 flex items-center gap-1.5">
          <Plane className="w-3.5 h-3.5" /> {t('booking.airportPickup')}
        </label>
        <input type="text" value={form.pickup} onChange={e => updateForm('pickup', e.target.value)}
          placeholder="e.g. Delhi Airport, Hotel Name..."
          className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
      </div>

      {/* Special Requests */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Special Requests</label>
        <textarea value={form.specialRequests} onChange={e => updateForm('specialRequests', e.target.value)}
          rows={3} placeholder="Any special requests, accessibility needs, or preferences..."
          className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm resize-none" />
      </div>
    </div>
  )

  const renderPayment = () => (
    <div className="space-y-5">
      <h3 className="text-lg font-bold text-foreground">{t('booking.paymentOptions')}</h3>

      {/* Booking Summary */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Tour</span>
          <span className="font-semibold text-foreground text-right max-w-[200px]">{tourName}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Date</span>
          <span className="font-semibold text-foreground">{formatDate()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Travelers</span>
          <span className="font-semibold text-foreground">{groupSize}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Price/Person</span>
          <span className="font-semibold text-foreground">${pricePerPerson.toLocaleString()}</span>
        </div>
        <div className="border-t border-border pt-3 flex justify-between text-sm">
          <span className="font-semibold text-foreground">Total Amount</span>
          <span className="text-xl font-bold text-orange-600">${totalAmount.toLocaleString()}</span>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="space-y-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-foreground text-sm">Pay with PayPal</h4>
          </div>
          <PayPalButtonWrapper
            amount={totalAmount}
            currency="USD"
            tourName={tourName}
            onSuccess={() => { setPaypalSuccess(true); handleConfirmBooking() }}
            onError={(err) => console.error('PayPal Error:', err)}
          />
        </div>

        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-3 uppercase font-semibold">— Or Pay Later —</div>
          <button
            onClick={handleConfirmBooking}
            className="w-full py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all text-sm flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Confirm & Pay via WhatsApp
          </button>
          <p className="text-xs text-muted-foreground mt-2">Our team will contact you for payment details</p>
        </div>
      </div>
    </div>
  )

  const renderConfirmation = () => {
    const whatsappUrl = `https://wa.me/917404296309?text=${getWhatsAppMessage()}`

    return (
      <div className="text-center space-y-6">
        {/* Success Animation */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            {paypalSuccess && (
              <div className="absolute -top-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center ring-2 ring-background">
                <CreditCard className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {paypalSuccess ? 'Payment Successful! 🎉' : 'Booking Confirmed! 🎉'}
          </h2>
          <p className="text-muted-foreground text-sm">
            {paypalSuccess
              ? 'Your payment has been processed and your tour is secured.'
              : 'Your tour has been reserved. Complete payment to secure your spot.'}
          </p>
        </div>

        {/* Booking Reference */}
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="inline-block px-4 py-1.5 bg-orange-100 dark:bg-orange-900/30 rounded-full text-sm font-semibold text-orange-600">
            Ref: {confirmedBookingRef}
          </div>

          <div className="text-left space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Tour</span><span className="font-semibold text-foreground">{tourName}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="font-semibold text-foreground">{formatDate()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Travelers</span><span className="font-semibold text-foreground">{groupSize}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="text-xl font-bold text-foreground">${totalAmount.toLocaleString()}</span></div>
            {paypalSuccess && <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="text-green-600 font-semibold flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Paid</span></div>}
          </div>
        </div>

        {/* WhatsApp */}
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {paypalSuccess
              ? 'Connect with us on WhatsApp for any questions about your tour:'
              : 'Click below to share your booking details with our team via WhatsApp:'}
          </p>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white rounded-xl font-semibold hover:shadow-lg hover:from-[#20BA5E] hover:to-[#0F6B4A] transition-all transform hover:scale-[1.02] active:scale-95"
          >
            <MessageCircle className="w-5 h-5" />
            Chat on WhatsApp
          </a>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="w-3 h-3 text-yellow-500" />
            Our team responds within 5 minutes
          </div>
        </div>

        {/* Trust Badge */}
        <div className="flex items-center justify-center gap-2 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30 rounded-xl">
          <Shield className="w-4 h-4 text-green-600" />
          <span className="text-xs text-green-700 dark:text-green-400 font-semibold">100% Secure • Encrypted • Verified</span>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white dark:bg-[#0f0f12] rounded-2xl max-w-lg w-full border border-border shadow-2xl overflow-hidden animate-fade-in mx-auto" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-[#0f0f12] z-10 px-5 py-4 border-b border-border">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-xl font-bold text-foreground">
              {step === 'details' ? 'Book Your Tour' :
               step === 'preferences' ? 'Your Preferences' :
               step === 'payment' ? 'Payment' : 'Confirmation'}
            </h2>
            <button onClick={onClose} className="p-1.5 hover:bg-secondary rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          {step !== 'confirmation' && renderStepIndicator()}
        </div>

        {/* Body */}
        <div className="px-5 py-6 max-h-[65vh] overflow-y-auto scrollbar-thin">
          {step === 'details' && renderDetailsForm()}
          {step === 'preferences' && renderPreferencesForm()}
          {step === 'payment' && renderPayment()}
          {step === 'confirmation' && renderConfirmation()}
        </div>

        {/* Footer */}
        {step !== 'confirmation' && (
          <div className="sticky bottom-0 bg-white dark:bg-[#0f0f12] px-5 py-4 border-t border-border flex items-center gap-3">
            {step !== 'details' && (
              <button onClick={() => setStep(step === 'preferences' ? 'details' : 'preferences')}
                className="px-5 py-2.5 border border-border rounded-xl text-sm font-semibold text-foreground hover:bg-secondary transition-all"
              >
                {t('booking.back')}
              </button>
            )}
            <button
              onClick={() => {
                if (step === 'details') validateStep1() && setStep('preferences')
                else if (step === 'preferences') setStep('payment')
              }}
              disabled={step === 'details' && !validateStep1()}
              className="ml-auto px-6 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {step === 'payment' ? (
                <><CreditCard className="w-4 h-4" /> {t('booking.completeBooking')}</>
              ) : (
                <><Send className="w-4 h-4" /> {t('booking.continue')}</>
              )}
            </button>
          </div>
        )}

        {/* Confirmation Footer */}
        {step === 'confirmation' && (
          <div className="px-5 py-4 border-t border-border">
            <button onClick={onClose}
              className="w-full py-3 text-foreground font-semibold hover:bg-secondary rounded-xl transition-colors text-sm"
            >
              {t('booking.continueExploring')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
