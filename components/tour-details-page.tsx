'use client'

import { useState, useEffect, useMemo } from 'react'
import { 
  MapPin, Clock, Users, Star, ChevronRight, X, Shield,
  Search, SlidersHorizontal, Filter,
  Eye, Sparkles, CheckCircle2
} from 'lucide-react'
import BookingCalendar from '@/components/booking-calendar'
import WeatherWidget from '@/components/weather-widget'
import BuildTourWizard from '@/components/build-tour-wizard'
import AdvancedBookingDialog from '@/components/advanced-booking-dialog'
import WishlistButton from '@/components/wishlist-button'
import CompareButton from '@/components/compare-button'
import ReviewSection from '@/components/review-section'
import { useTours } from '@/lib/tour-store'
import { useTranslation } from '@/lib/i18n-context'

interface TourDetailsPageProps {
  filterDestination?: string
  onClearFilter?: () => void
}

const CATEGORIES = ['all', 'cultural', 'heritage', 'wellness', 'spiritual', 'adventure', 'wildlife', 'beach', 'food']

export default function TourDetailsPage({ filterDestination, onClearFilter }: TourDetailsPageProps) {
  const { t } = useTranslation()
  const { tours } = useTours()
  const [selectedTourIndex, setSelectedTourIndex] = useState(0)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [groupSize, setGroupSize] = useState('2')
  const [showWizard, setShowWizard] = useState(false)
  const [showBooking, setShowBooking] = useState(false)
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false)
  const [showTourGrid, setShowTourGrid] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'rating' | 'name'>('rating')
  const [showFilters, setShowFilters] = useState(false)
  const [quickViewTour, setQuickViewTour] = useState<number | null>(null)

  // Filter and search
  const filteredTours = useMemo(() => {
    let result = filterDestination
      ? tours.filter(t =>
          t.location.toLowerCase().includes(filterDestination.toLowerCase()) ||
          t.title.toLowerCase().includes(filterDestination.toLowerCase())
        )
      : tours

    // Apply search
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.overview.toLowerCase().includes(q)
      )
    }

    // Apply category filter
    if (categoryFilter !== 'all') {
      result = result.filter(t => t.category.toLowerCase() === categoryFilter || t.category === categoryFilter)
    }

    // Apply sort
    switch (sortBy) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break
      case 'price-desc': result.sort((a, b) => b.price - a.price); break
      case 'rating': result.sort((a, b) => b.rating - a.rating); break
      case 'name': result.sort((a, b) => a.title.localeCompare(b.title)); break
    }

    return result
  }, [tours, filterDestination, searchQuery, categoryFilter, sortBy])

  const displayTours = filteredTours.length > 0 ? filteredTours : tours
  const safeIndex = Math.min(selectedTourIndex, displayTours.length - 1)
  const tour = displayTours[safeIndex] || displayTours[0]

  useEffect(() => {
    if (filterDestination && tours.length > 0) {
      const destLower = filterDestination.toLowerCase()
      const matchIndex = tours.findIndex(t =>
        t.location.toLowerCase().includes(destLower) ||
        t.title.toLowerCase().includes(destLower)
      )
      if (matchIndex >= 0) {
        setSelectedTourIndex(matchIndex)
        setSelectedDate(null)
        setShowTourGrid(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }, [filterDestination, tours])

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
  }

  const handleRequestBooking = () => {
    setShowBooking(true)
    setMobileBookingOpen(false)
  }

  if (!tour) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Sparkles className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
        <h2 className="text-xl font-bold text-foreground mb-2">{t('tours.noToursFound')}</h2>
        <p className="text-muted-foreground">{t('tours.noToursDesc')}</p>
      </div>
    </div>
  )

  const totalValue = tour.price * parseInt(groupSize || '1')

  return (
    <section className="bg-background min-h-screen flex flex-col">
      {/* Destination Filter Banner */}
      {filterDestination && (
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 flex-shrink-0">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm sm:text-base">
              <MapPin className="w-4 h-4" />
              <span>{t('tours.showing')} <strong className="capitalize">{filterDestination}</strong></span>
              <span className="text-white/70 text-xs ml-2">
                ({displayTours.length} {t('tours.found')})
              </span>
            </div>
            <button
              onClick={() => { onClearFilter?.(); setSelectedTourIndex(0); setShowTourGrid(true) }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-medium transition-all cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {t('common.clear')}
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-card border-b border-border flex-shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('tours.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl text-sm font-medium transition-all ${
                showFilters || categoryFilter !== 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground hover:bg-secondary'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">{t('tours.filters')}</span>
              {(categoryFilter !== 'all' || searchQuery) && (
                <span className="w-2 h-2 rounded-full bg-current" />
              )}
            </button>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="rating">{t('tours.sortBestRating')}</option>
              <option value="price-asc">{t('tours.sortPriceLow')}</option>
              <option value="price-desc">{t('tours.sortPriceHigh')}</option>
              <option value="name">{t('tours.sortName')}</option>
            </select>

            {/* View Toggle */}
            <button
              onClick={() => setShowTourGrid(!showTourGrid)}
              className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                showTourGrid ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground hover:bg-secondary'
              }`}
              title={showTourGrid ? t('tours.viewDetails') : t('tours.backToAll')}
            >
              {showTourGrid ? (
                <Eye className="w-4 h-4" />
              ) : (
                <SlidersHorizontal className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Category Chips */}
          {showFilters && (
            <div className="flex gap-1.5 mt-3 overflow-x-auto pb-2 scrollbar-thin animate-fade-in -mx-1 px-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    categoryFilter === cat
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                  }`}
                >
                  {t(`tours.${cat}`)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tour Grid View */}
      {showTourGrid ? (
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {/* Results count */}
            <div className="flex items-center justify-between mb-6">
              <div className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{displayTours.length}</span> {t('tours.found')}
                {searchQuery && <span> {t('common.search')} &quot;{searchQuery}&quot;</span>}
              </div>
            </div>

            {/* Tour Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {displayTours.map((item, i) => (
                <div
                  key={item.id}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  onClick={() => { setSelectedTourIndex(displayTours.indexOf(item)); setShowTourGrid(false); setSelectedDate(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                >
                  {/* Card Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 bg-white/20 backdrop-blur-sm text-white rounded-full text-xs font-medium border border-white/20">
                        {item.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <WishlistButton tourId={item.id} />
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="flex items-center gap-1.5 text-white text-sm font-semibold drop-shadow-lg">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        {item.rating}
                        <span className="text-white/70 text-xs font-normal">({item.reviews})</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-3">
                    <h3 className="font-semibold text-foreground text-sm leading-tight line-clamp-2 group-hover:text-orange-600 transition-colors">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5" />
                      {item.location}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {item.duration.split('/')[0].trim()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {item.groupSize}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <div>
                        <span className="text-lg font-bold text-foreground">${item.price}</span>
                        <span className="text-xs text-muted-foreground">{t('tours.perPerson')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CompareButton tourId={item.id} />
                        <span className="text-xs text-primary font-medium group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                          {t('tours.viewDetails')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {displayTours.length === 0 && (
              <div className="text-center py-20">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-bold text-foreground mb-2">{t('tours.noMatchTitle')}</h3>
                <p className="text-muted-foreground text-sm mb-4">{t('tours.noMatchDesc')}</p>
                <button
                  onClick={() => { setSearchQuery(''); setCategoryFilter('all') }}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all"
                >
                  {t('tours.clearAllFilters')}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tour Detail View */
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
            {/* Back button */}
            <button
              onClick={() => setShowTourGrid(true)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors group"
            >
              <ChevronRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
              {t('tours.backToAll')}
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-12">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8 lg:space-y-12">
                {/* Hero Section */}
                <div className="relative rounded-2xl overflow-hidden">
                  <div className="aspect-[21/9] sm:aspect-[3/1] relative">
                    <img src={tour.image} alt={tour.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white rounded-full text-xs font-semibold border border-white/20">{tour.category}</span>
                        {tour.rating >= 4.5 && (
                          <span className="px-3 py-1 bg-yellow-500/80 backdrop-blur-sm text-white rounded-full text-xs font-semibold">{t('tours.topRated')}</span>
                        )}
                      </div>
                      <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white drop-shadow-lg">{tour.title}</h1>
                      <div className="flex flex-wrap items-center gap-3 sm:gap-6 mt-2 text-white/90 text-sm">
                        <div className="flex items-center gap-1.5">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{tour.rating}</span>
                          <span className="text-white/70">({tour.reviews} {t('tours.reviews')})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          {tour.location}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Info Strip */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-card border border-border rounded-xl p-3 sm:p-4 hover:shadow-md transition-all">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center mb-2">
                      <Clock className="w-4 h-4 text-orange-600" />
                    </div>
                    <div className="text-xs text-muted-foreground">{t('tours.quickInfoDuration')}</div>
                    <div className="font-semibold text-foreground text-sm">{tour.duration.split('/')[0].trim()}</div>
                  </div>
                  <div className="bg-card border border-border rounded-xl p-3 sm:p-4 hover:shadow-md transition-all">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-2">
                      <Users className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-xs text-muted-foreground">{t('tours.quickInfoGroupSize')}</div>
                    <div className="font-semibold text-foreground text-sm">{tour.groupSize}</div>
                  </div>
                  <div className="bg-card border border-border rounded-xl p-3 sm:p-4 hover:shadow-md transition-all">
                    <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-2">
                      <MapPin className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="text-xs text-muted-foreground">{t('tours.quickInfoLocation')}</div>
                    <div className="font-semibold text-foreground text-sm">{tour.location.split(',')[0]}</div>
                  </div>
                </div>

                {/* Overview */}
                <div>
                  <h2 className="text-xl lg:text-2xl font-bold text-foreground mb-4">{t('tours.about')}</h2>
                  <p className="text-base lg:text-lg text-muted-foreground leading-relaxed">{tour.overview}</p>
                </div>

                {/* Highlights */}
                <div>
                  <h2 className="text-xl lg:text-2xl font-bold text-foreground mb-4">{t('tours.highlights')}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
                    {tour.highlights.map((highlight, i) => (
                      <div key={i} className="flex gap-3 items-start p-3 bg-card border border-border/50 rounded-xl hover:border-primary/30 hover:bg-primary/5 transition-all">
                        <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-orange-600" />
                        </div>
                        <span className="text-sm lg:text-base text-foreground">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Itinerary Timeline */}
                <div>
                  <h2 className="text-xl lg:text-2xl font-bold text-foreground mb-4">{t('tours.itinerary')}</h2>
                  <div className="relative">
                    <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-orange-500 via-orange-400 to-orange-300 dark:from-orange-600 dark:to-orange-800 rounded-full" />
                    <div className="space-y-5 lg:space-y-6">
                      {tour.itinerary.map((item, i) => (
                        <div key={i} className="relative pl-8 lg:pl-10">
                          <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 border-2 border-orange-500 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-orange-500" />
                          </div>
                          <div className="bg-card border border-border rounded-xl p-4 lg:p-5 hover:shadow-md transition-all">
                            <div className="font-semibold text-orange-600 dark:text-orange-400 text-xs sm:text-sm mb-1">{item.day}</div>
                            <div className="text-base lg:text-lg font-semibold text-foreground mb-1">{item.title}</div>
                            <div className="text-sm lg:text-base text-muted-foreground">{item.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reviews Section */}
                <ReviewSection tourId={tour.id} tourName={tour.title} />
              </div>

              {/* Sidebar */}
              <div className="hidden lg:block lg:sticky lg:top-4 lg:self-start">
                <div className="space-y-6">
                  {/* Price Card */}
                  <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
                    <div className="text-center mb-6">
                      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{t('tours.pricePerPerson')}</div>
                      <div className="text-3xl font-bold text-foreground">${tour.price}</div>
                      <div className="text-sm text-muted-foreground mt-1">{t('tours.includes')}</div>
                    </div>

                    <BookingCalendar disabledDates={tour.disabledDates} onDateSelect={handleDateSelect} />

                    {selectedDate && (
                      <div className="mt-5 pt-5 border-t border-border space-y-4 animate-fade-in">
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800/50">
                          <div className="text-xs text-muted-foreground mb-1">{t('booking.selectedDate')}</div>
                          <div className="font-semibold text-foreground text-sm">
                            {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">{t('booking.groupSize')}</label>
                          <select value={groupSize} onChange={e => setGroupSize(e.target.value)}
                            className="w-full px-4 py-2.5 bg-secondary border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                              <option key={n} value={n}>{n} {n === 1 ? t('booking.traveler') : t('booking.travelers')}</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex justify-between items-center py-2 border-t border-border/50">
                          <span className="text-sm text-muted-foreground">{t('booking.total')}:</span>
                          <div className="text-xl font-bold text-foreground">${totalValue}</div>
                        </div>

                        {/* Quick Price Breakdown */}
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div className="flex justify-between"><span>{t('tours.tourPrice', { count: parseInt(groupSize), price: tour.price })}</span><span>${totalValue}</span></div>
                          <div className="flex justify-between"><span>{t('tours.serviceFee')}</span><span className="text-green-600">{t('tours.free')}</span></div>
                          <div className="flex justify-between"><span>{t('tours.taxesIncluded')}</span><span className="text-green-600">{t('tours.included')}</span></div>
                        </div>
                      </div>
                    )}

                    <button
                      disabled={!selectedDate}
                      onClick={handleRequestBooking}
                      className={`w-full py-3 mt-4 rounded-xl font-semibold transition-all text-sm ${
                        selectedDate
                          ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-lg shadow-orange-600/20 hover:shadow-xl'
                          : 'bg-muted text-muted-foreground cursor-not-allowed'
                      }`}
                    >
                      {selectedDate ? t('tours.continueBooking') : t('tours.selectDate')}
                    </button>

                    <button onClick={() => setShowWizard(true)}
                      className="w-full py-2.5 mt-3 rounded-xl font-semibold border border-primary/30 text-primary hover:bg-primary/5 transition-all text-sm"
                    >
                      {t('tours.buildCustom')}
                    </button>

                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30 rounded-xl text-center">
                      <div className="flex items-center justify-center gap-1.5 text-xs text-green-700 dark:text-green-400 font-semibold">
                        <Shield className="w-3.5 h-3.5" />
                        {t('tours.guaranteed')}
                      </div>
                    </div>
                  </div>

                  <WeatherWidget
                    destination={tour.location.split(',')[0]}
                    temperature={28} condition="Sunny"
                    bestTimeStart="October" bestTimeEnd="March"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}          {/* Mobile Booking Bar */}
      {!showTourGrid && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-[#0f0f12]/95 backdrop-blur-md border-t border-border p-3 z-40 shadow-2xl safe-area-bottom">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div>
              <div className="text-lg font-bold text-foreground">${tour.price}</div>
              <div className="text-xs text-muted-foreground">{t('tours.perPerson')}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowWizard(true)}
                className="px-4 py-2.5 border border-primary/30 text-primary rounded-xl text-sm font-semibold hover:bg-primary/5 transition-all"
              >{t('tours.custom')}</button>
              <button onClick={() => setMobileBookingOpen(true)}
                className="px-6 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-semibold hover:bg-orange-700 shadow-lg transition-all"
              >{t('tours.bookNow')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Booking Modal */}
      {mobileBookingOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setMobileBookingOpen(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-[#0f0f12] rounded-t-2xl max-h-[85vh] overflow-y-auto animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-border sticky top-0 bg-white dark:bg-[#0f0f12] z-10 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">{t('tours.bookTitle', { tour: tour.title })}</h3>
              <button onClick={() => setMobileBookingOpen(false)} className="p-1.5 hover:bg-secondary rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-5">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">${tour.price}</div>
                <div className="text-sm text-muted-foreground">{t('tours.perPerson')}</div>
              </div>
              <BookingCalendar disabledDates={tour.disabledDates} onDateSelect={handleDateSelect} />
              {selectedDate && (
                <div className="space-y-4 animate-fade-in">
                  <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800/50">
                    <div className="text-xs text-muted-foreground mb-1">{t('booking.selectedDate')}</div>
                    <div className="font-semibold text-foreground">{selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">{t('booking.groupSize')}</label>
                    <select value={groupSize} onChange={e => setGroupSize(e.target.value)} className="w-full px-4 py-3 bg-secondary border border-border rounded-xl text-foreground">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                        <option key={n} value={n}>{n} {n === 1 ? t('booking.traveler') : t('booking.travelers')}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-between items-center py-3 border-t border-border">
                    <span className="text-muted-foreground">{t('tours.totalTravelers', { count: parseInt(groupSize) })}</span>
                    <div className="text-xl font-bold text-foreground">${totalValue}</div>
                  </div>
                </div>
              )}
              <button disabled={!selectedDate} onClick={handleRequestBooking}
                className={`w-full py-3.5 rounded-xl font-semibold text-sm ${
                  selectedDate ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-lg' : 'bg-muted text-muted-foreground cursor-not-allowed'
                }`}
              >{selectedDate ? t('tours.continueBooking') : t('tours.selectDate')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Padding for mobile booking bar */}
      {!showTourGrid && <div className="lg:hidden h-16" />}

      {/* Build Tour Wizard */}
      {showWizard && <BuildTourWizard isOpen={showWizard} onClose={() => setShowWizard(false)} />}

      {/* Advanced Booking Dialog */}
      {showBooking && (
        <AdvancedBookingDialog
          isOpen={showBooking}
          onClose={() => setShowBooking(false)}
          tourName={tour.title}
          selectedDate={selectedDate || undefined}
          groupSize={parseInt(groupSize)}
          pricePerPerson={tour.price}
          totalAmount={totalValue}
        />
      )}
    </section>
  )
}
