'use client'

import { useState } from 'react'
import { Calendar, MapPin, Users, DollarSign, CheckCircle, Clock, X, Search, ChevronRight } from 'lucide-react'
import { useBookings } from '@/lib/booking-store'
import Link from 'next/link'

export default function MyBookingsPage() {
  const { bookings } = useBookings()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all')

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = !searchQuery || 
      b.tour.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.bookingRef.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (statusFilter === 'all') return matchesSearch
    // Simple status logic: past dates are completed, future are upcoming
    const isPast = b.requestedDate < new Date().toISOString().split('T')[0]
    if (statusFilter === 'upcoming') return matchesSearch && !isPast
    if (statusFilter === 'completed') return matchesSearch && isPast
    return matchesSearch
  }).sort((a, b) => new Date(b.requestedDate).getTime() - new Date(a.requestedDate).getTime())

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground">My Bookings</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">My Bookings</h1>
          <p className="text-muted-foreground mt-1">Track and manage your tour bookings</p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by tour name or destination..."
              className="w-full pl-10 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div className="flex gap-2">
            {(['all', 'upcoming', 'completed'] as const).map(status => (
              <button key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all capitalize ${
                  statusFilter === status
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-secondary text-muted-foreground hover:text-foreground border border-border'
                }`}>
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
            <h2 className="text-lg font-bold text-foreground mb-2">No Bookings Found</h2>
            <p className="text-muted-foreground text-sm mb-6">
              {searchQuery ? 'Try a different search term.' : 'You haven\'t made any bookings yet.'}
            </p>
            {!searchQuery && (
              <Link href="/tours"
                className="inline-flex px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
                Explore Tours
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(booking => {
              const isPast = booking.requestedDate < new Date().toISOString().split('T')[0]
              return (
                <div key={booking.bookingRef}
                  className="bg-card border border-border/50 rounded-2xl p-4 sm:p-5 hover:shadow-md transition-all group">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    {/* Status Indicator */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isPast ? 'bg-green-100 dark:bg-green-900/20' : 'bg-orange-100 dark:bg-orange-900/20'
                    }`}>
                      {isPast 
                        ? <CheckCircle className="w-5 h-5 text-green-600" />
                        : <Clock className="w-5 h-5 text-orange-600" />
                      }
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-foreground text-sm sm:text-base group-hover:text-orange-600 transition-colors">
                            {booking.tour}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {booking.destination}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {new Date(booking.requestedDate).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" /> {booking.groupSize}
                            </span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-lg font-bold text-foreground">${booking.amount}</div>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            isPast
                              ? 'bg-green-100 dark:bg-green-900/20 text-green-600'
                              : 'bg-orange-100 dark:bg-orange-900/20 text-orange-600'
                          }`}>
                            {isPast ? 'Completed' : 'Upcoming'}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 text-[10px] text-muted-foreground font-mono">
                        Ref: {booking.bookingRef}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
