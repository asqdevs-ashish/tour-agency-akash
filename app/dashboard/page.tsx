'use client'

import { useState, useEffect } from 'react'
import { useBookings } from '@/lib/booking-store'
import { useWishlist } from '@/lib/wishlist-store'
import { useReviews } from '@/lib/review-store'
import { useTours } from '@/lib/tour-store'
import { useReferral } from '@/lib/referral-store'
import Link from 'next/link'
import {
  Calendar, Heart, Star, Share2, User, MapPin, Clock, DollarSign,
  ChevronRight, CheckCircle, MessageSquare, Copy, Check, Sparkles, LogIn, LogOut, Gift
} from 'lucide-react'
import { useUser } from '@/lib/user-store'
import { getComboBookings, type ComboBooking } from '@/lib/multi-city-booking'

export default function DashboardPage() {
  const { bookings } = useBookings()
  const { wishlist, clearWishlist } = useWishlist()
  const { reviews } = useReviews()
  const { tours } = useTours()
  const { referral, generateReferral, getReferralLink, shareViaWhatsApp, shareViaEmail, copyLink } = useReferral()
  const { user, isLoggedIn, logoutUser } = useUser()
  const [activeTab, setActiveTab] = useState<'bookings' | 'wishlist' | 'reviews' | 'referral' | 'combos'>('bookings')
  const [name, setName] = useState('')
  const [copied, setCopied] = useState(false)
  const [showReferralForm, setShowReferralForm] = useState(false)
  const [comboBookings, setComboBookings] = useState<ComboBooking[]>([])

  useEffect(() => {
    setComboBookings(getComboBookings())
  }, [])

  const wishlistTours = tours.filter(t => wishlist.includes(t.id))

  // Filter bookings by logged-in user's email if authenticated
  const myBookings = isLoggedIn && user
    ? bookings.filter(b => b.clientEmail?.toLowerCase() === user.email.toLowerCase())
    : bookings

  // Filter combos by logged-in user's email
  const myCombos = isLoggedIn && user
    ? comboBookings.filter(c => c.email?.toLowerCase() === user.email.toLowerCase())
    : comboBookings

  const upcomingBookings = myBookings.filter(b => b.requestedDate >= new Date().toISOString().split('T')[0])
  const pastBookings = myBookings.filter(b => b.requestedDate < new Date().toISOString().split('T')[0])

  const totalSpent = myBookings.reduce((s, b) => s + b.amount, 0) + myCombos.reduce((s, c) => s + c.finalAmount, 0)

  const statCards = [
    { icon: Calendar, label: 'My Bookings', value: myBookings.length, bg: 'bg-orange-100 dark:bg-orange-900/20', ic: 'text-orange-600' },
    { icon: Gift, label: 'My Combos', value: myCombos.length, bg: 'bg-purple-100 dark:bg-purple-900/20', ic: 'text-purple-600' },
    { icon: Heart, label: 'Wishlist', value: wishlist.length, bg: 'bg-red-100 dark:bg-red-900/20', ic: 'text-red-600' },
    { icon: DollarSign, label: 'Total Spent', value: `$${totalSpent.toLocaleString()}`, bg: 'bg-green-100 dark:bg-green-900/20', ic: 'text-green-600' },
  ]

  const handleCopyLink = async () => {
    const success = await copyLink()
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const tabs = [
    { id: 'bookings' as const, label: 'Bookings', icon: Calendar, count: myBookings.length },
    { id: 'combos' as const, label: 'Combos', icon: Gift, count: myCombos.length },
    { id: 'wishlist' as const, label: 'Wishlist', icon: Heart, count: wishlist.length },
    { id: 'reviews' as const, label: 'Reviews', icon: Star, count: reviews.length },
    { id: 'referral' as const, label: 'Refer & Earn', icon: Share2 },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                {isLoggedIn && user ? `Hi, ${user.name}! 👋` : 'My Dashboard'}
              </h1>
              <p className="text-muted-foreground mt-1">
                {isLoggedIn && user ? `${user.email}` : 'Manage your bookings, wishlist, and more'}
              </p>
            </div>
            {isLoggedIn && (
              <button onClick={logoutUser}
                className="flex items-center gap-1.5 px-3 py-2 bg-secondary border border-border rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all">
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
          {!isLoggedIn && (
            <div className="mt-4 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/30 rounded-xl flex items-center justify-between">
              <p className="text-xs text-orange-700 dark:text-orange-300">Sign in to save your bookings and wishlist across devices!</p>
              <a href="/login" className="text-xs font-semibold text-orange-600 hover:text-orange-700 px-3 py-1.5 bg-white dark:bg-card rounded-lg border border-orange-200 dark:border-orange-800/30">
                Sign In
              </a>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {statCards.map((stat, i) => (
            <div key={i} className="bg-card border border-border/50 rounded-2xl p-4">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-2`}>
                <stat.icon className={`w-5 h-5 ${stat.ic}`} />
              </div>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-secondary/50 rounded-xl mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {(tab as any).count > 0 && (
                <span className="w-5 h-5 bg-orange-600 text-white text-[10px] rounded-full flex items-center justify-center">
                  {(tab as any).count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'combos' && (
          <div className="space-y-4">
            {myCombos.length === 0 ? (
              <div className="text-center py-16">
                <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
                <h3 className="text-lg font-bold text-foreground mb-2">No Combos Yet</h3>
                <p className="text-muted-foreground text-sm mb-6">Create a multi-city combo and save up to 15%!</p>
                <Link href="/my-combos" className="inline-flex px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
                  View Combo Page
                </Link>
              </div>
            ) : (
              <>
                <div className="text-xs text-muted-foreground mb-2">{myCombos.length} combo booking(s)</div>
                {myCombos.slice(0, 5).map(c => (
                  <div key={c.id} className="bg-card border border-border/50 rounded-xl p-4 hover:shadow-sm transition-all">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground text-sm">{c.tours.length}-Tour Combo</h4>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            c.status === 'confirmed'
                              ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                              : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300'
                          }`}>
                            {c.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {c.tours.map(t => t.destination.split(',')[0]).join(', ')}</span>
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {c.createdAt.split('T')[0]}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-xs">
                          <span className="font-semibold text-foreground">${c.finalAmount.toLocaleString()}</span>
                          {c.discountAmount > 0 && (
                            <span className="text-green-600">(-${c.discountAmount.toLocaleString()})</span>
                          )}
                        </div>
                      </div>
                      <Link href="/my-combos" className="text-xs px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all flex-shrink-0">
                        View
                      </Link>
                    </div>
                  </div>
                ))}
                <div className="mt-4">
                  <Link href="/my-combos" className="text-sm text-orange-600 font-medium hover:underline flex items-center gap-1">
                    View all combos <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {myBookings.length === 0 ? (
              <div className="text-center py-16">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
                <h3 className="text-lg font-bold text-foreground mb-2">No Bookings Yet</h3>
                <p className="text-muted-foreground text-sm mb-6">Start exploring and book your first tour!</p>
                <Link href="/tours" className="inline-flex px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
                  Explore Tours
                </Link>
              </div>
            ) : (
              <>
                {upcomingBookings.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground text-sm mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-orange-500" /> Upcoming ({upcomingBookings.length})
                    </h3>
                    {upcomingBookings.slice(0, 5).map(b => (
                      <div key={b.bookingRef} className="bg-card border border-border/50 rounded-xl p-4 mb-2 hover:shadow-sm transition-all">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-semibold text-foreground text-sm">{b.tour}</h4>
                            <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {b.destination}</span>
                              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {b.requestedDate}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {b.groupSize} travelers</span>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="font-bold text-foreground">${b.amount}</div>
                            <span className="text-[10px] text-orange-600 bg-orange-100 dark:bg-orange-900/20 px-2 py-0.5 rounded-full font-medium">Upcoming</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  <Link href="/my-bookings" className="text-sm text-orange-600 font-medium hover:underline flex items-center gap-1">
                    View all bookings <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="space-y-4">
            {wishlistTours.length === 0 ? (
              <div className="text-center py-16">
                <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
                <h3 className="text-lg font-bold text-foreground mb-2">Wishlist is Empty</h3>
                <p className="text-muted-foreground text-sm mb-6">Save tours you love by clicking the heart icon</p>
                <Link href="/tours" className="inline-flex px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
                  Browse Tours
                </Link>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">{wishlistTours.length} tour(s) saved</p>
                  <button onClick={clearWishlist} className="text-xs text-red-500 hover:text-red-600 font-medium">Clear All</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wishlistTours.map(tour => (
                    <div key={tour.id} className="bg-card border border-border/50 rounded-xl overflow-hidden hover:shadow-md transition-all">
                      <div className="flex gap-3 p-3">
                        <img src={tour.image} alt={tour.title} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-foreground text-sm line-clamp-2">{tour.title}</h4>
                          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" /> {tour.location.split(',')[0]}
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-foreground text-sm">${tour.price}</span>
                            <Link href={`/tours`}
                              className="text-xs px-3 py-1 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all">
                              View
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="text-center py-16">
                <Star className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
                <h3 className="text-lg font-bold text-foreground mb-2">No Reviews Yet</h3>
                <p className="text-muted-foreground text-sm">Share your experience after a tour!</p>
              </div>
            ) : (
              reviews.slice(0, 10).map(review => (
                <div key={review.id} className="bg-card border border-border/50 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-foreground text-sm">{review.tourName}</h4>
                      <div className="flex items-center gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{review.date}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.text}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'referral' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20 border border-orange-200/50 dark:border-orange-800/20 rounded-2xl p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Share2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Refer a Friend & Earn</h3>
              <p className="text-muted-foreground text-sm mb-2">Get <strong className="text-orange-600">$50</strong> for every friend who books! They get <strong className="text-orange-600">10% OFF</strong> too!</p>
            </div>

            {!referral ? (
              <div className="bg-card border border-border/50 rounded-xl p-6">
                {showReferralForm ? (
                  <div className="space-y-4">
                    <input type="text" value={name} onChange={e => setName(e.target.value)}
                      placeholder="Enter your name to generate your link"
                      className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" />
                    <button onClick={() => { if (name.trim()) { generateReferral(name.trim()); setShowReferralForm(false) } }}
                      disabled={!name.trim()}
                      className="w-full py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-40 transition-all">
                      Generate My Referral Link
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setShowReferralForm(true)}
                    className="w-full py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
                    Start Referring
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-card border border-border/50 rounded-xl p-5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">Your Referral Link</label>
                  <div className="flex gap-2">
                    <input type="text" value={getReferralLink()} readOnly
                      className="flex-1 px-4 py-2.5 bg-secondary border border-border rounded-xl text-foreground text-xs font-mono focus:outline-none" />
                    <button onClick={handleCopyLink}
                      className="px-4 py-2.5 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-all flex-shrink-0">
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={shareViaWhatsApp}
                    className="flex-1 py-3 bg-[#25D366] text-white rounded-xl font-semibold hover:bg-[#20BA5E] transition-all text-sm">
                    Share on WhatsApp
                  </button>
                  <button onClick={shareViaEmail}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm">
                    Share via Email
                  </button>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30 rounded-xl">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-green-700 dark:text-green-400 font-medium">
                      Code: <strong>{referral.code}</strong> — {referral.usedCount} referral(s) used
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
