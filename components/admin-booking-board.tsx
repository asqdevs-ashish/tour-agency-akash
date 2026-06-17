'use client'

import { useState } from 'react'
import { Check, X, Clock, AlertCircle, Plus, Edit3, Trash2, Search, Save, User, Mail, Calendar, Users, DollarSign, Phone } from 'lucide-react'
import { useBookings, type Booking } from '@/lib/booking-store'

const TOUR_OPTIONS = [
  'Taj Mahal & Agra Fort Premium',
  'Rajasthan Palace & Culture',
  'Kerala Backwaters Luxury',
  'Varanasi Spiritual Journey',
  'Himalayan Trek Adventure',
  'Custom Tour',
]

const emptyBooking: {
  clientName: string; clientEmail: string; tour: string; destination: string;
  requestedDate: string; groupSize: number; amount: number; notes: string; status: string;
} = {
  clientName: '', clientEmail: '', tour: TOUR_OPTIONS[0], destination: '',
  requestedDate: '', groupSize: 2, amount: 0, notes: '', status: 'pending',
}

export default function AdminBookingBoard() {
  const { bookings, addBooking, updateBooking, deleteBooking } = useBookings()
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'rejected'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)
  const [form, setForm] = useState({ ...emptyBooking })
  const [viewBooking, setViewBooking] = useState<Booking | null>(null)

  const filteredBookings = bookings.filter(b => {
    const matchesFilter = filter === 'all' || b.status === filter
    const matchesSearch = b.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tour.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.destination.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const handleApprove = (id: string) => {
    updateBooking(id, { status: 'confirmed' })
  }

  const handleReject = (id: string) => {
    updateBooking(id, { status: 'rejected' })
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this booking?')) {
      deleteBooking(id)
    }
  }

  const handleEdit = (booking: Booking) => {
    setEditingBooking(booking)
    setForm({
      clientName: booking.clientName,
      clientEmail: booking.clientEmail,
      tour: booking.tour,
      destination: booking.destination,
      requestedDate: booking.requestedDate,
      groupSize: booking.groupSize,
      amount: booking.amount,
      notes: booking.notes,
      status: booking.status,
    })
    setShowCreateForm(true)
  }

  const handleCreateNew = () => {
    setEditingBooking(null)
    setForm({ ...emptyBooking })
    setShowCreateForm(true)
  }

  const handleSave = () => {
    if (!form.clientName || !form.clientEmail || !form.requestedDate) return
    if (editingBooking) {
      updateBooking(editingBooking.id, { ...form, status: form.status as 'pending' | 'confirmed' | 'rejected' })
    } else {
      addBooking({
        bookingRef: `INDT-${Date.now().toString(36).toUpperCase()}`,
        clientName: form.clientName,
        clientEmail: form.clientEmail,
        clientPhone: '',
        country: '',
        tour: form.tour,
        destination: form.destination,
        requestedDate: form.requestedDate,
        groupSize: form.groupSize,
        amount: form.amount,
        accommodation: 'standard',
        dietaryPreferences: [],
        pickup: '',
        specialRequests: form.notes,
        emergencyContact: '',
        paymentMethod: 'none',
        notes: form.notes,
        source: 'admin',
      })
    }
    setShowCreateForm(false)
    setEditingBooking(null)
    setForm({ ...emptyBooking })
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    rejected: bookings.filter(b => b.status === 'rejected').length,
    revenue: bookings.filter(b => b.status === 'confirmed').reduce((sum, b) => sum + b.amount, 0),
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700'
      case 'confirmed': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700'
      case 'rejected': return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-3.5 h-3.5" />
      case 'confirmed': return <Check className="w-3.5 h-3.5" />
      case 'rejected': return <X className="w-3.5 h-3.5" />
      default: return <AlertCircle className="w-3.5 h-3.5" />
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'text-foreground' },
          { label: 'Pending', value: stats.pending, color: 'text-yellow-600' },
          { label: 'Confirmed', value: stats.confirmed, color: 'text-green-600' },
          { label: 'Rejected', value: stats.rejected, color: 'text-red-600' },
          { label: 'Revenue', value: `$${(stats.revenue).toLocaleString()}`, color: 'text-primary' },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-3 sm:p-4 hover:shadow-md transition-all">
            <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
            <div className={`text-xl sm:text-2xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {(['all', 'pending', 'confirmed', 'rejected'] as const).map(status => (
            <button key={status} onClick={() => setFilter(status)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all capitalize ${
                filter === status ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card border border-border text-foreground hover:border-primary/50'
              }`}
            >{status} {status === 'all' ? `(${stats.total})` : `(${stats[status]})`}</button>
          ))}
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search bookings..." className="w-full sm:w-48 pl-9 pr-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <button onClick={handleCreateNew} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 whitespace-nowrap">
            <Plus className="w-4 h-4" /> New Booking
          </button>
        </div>
      </div>

      {/* Create/Edit Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8 px-4" onClick={() => setShowCreateForm(false)}>
          <div className="bg-card rounded-2xl max-w-lg w-full border border-border shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">{editingBooking ? 'Edit Booking' : 'Create New Booking'}</h2>
              <button onClick={() => setShowCreateForm(false)} className="p-1.5 hover:bg-secondary rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground block mb-1.5">Client Name *</label>
                  <input value={form.clientName} onChange={e => setForm(p => ({ ...p, clientName: e.target.value }))} placeholder="Full name" className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground block mb-1.5">Email *</label>
                  <input type="email" value={form.clientEmail} onChange={e => setForm(p => ({ ...p, clientEmail: e.target.value }))} placeholder="email@example.com" className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground block mb-1.5">Tour *</label>
                  <select value={form.tour} onChange={e => setForm(p => ({ ...p, tour: e.target.value }))} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
                    {TOUR_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">Destination</label>
                  <input value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))} placeholder="e.g. Agra" className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">Date *</label>
                  <input type="date" value={form.requestedDate} onChange={e => setForm(p => ({ ...p, requestedDate: e.target.value }))} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">Group Size</label>
                  <input type="number" min={1} value={form.groupSize} onChange={e => setForm(p => ({ ...p, groupSize: parseInt(e.target.value) || 1 }))} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">Amount ($)</label>
                  <input type="number" min={0} value={form.amount} onChange={e => setForm(p => ({ ...p, amount: parseInt(e.target.value) || 0 }))} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground block mb-1.5">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={3} placeholder="Special requests, notes..." className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                </div>
                {editingBooking && (
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-foreground block mb-1.5">Status</label>
                    <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-3 border-t border-border">
                <button onClick={() => setShowCreateForm(false)} className="px-5 py-2.5 bg-secondary text-foreground border border-border rounded-lg font-semibold hover:bg-secondary/80 transition-colors">Cancel</button>
                <button onClick={handleSave} disabled={!form.clientName || !form.clientEmail || !form.requestedDate} className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all ml-auto flex items-center gap-2">
                  <Save className="w-4 h-4" /> {editingBooking ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bookings Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase">Client</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Tour</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Date</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase">Size</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Amount</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="text-right px-4 sm:px-6 py-3 sm:py-4 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map(booking => (
                <tr key={booking.id} className="border-b border-border hover:bg-secondary/30 transition-colors group">
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <button onClick={() => setViewBooking(booking)} className="text-left">
                      <div className="font-semibold text-sm text-foreground hover:text-primary transition-colors">{booking.clientName}</div>
                      <div className="text-xs text-muted-foreground">{booking.clientEmail}</div>
                    </button>
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm text-foreground hidden md:table-cell max-w-[200px] truncate">{booking.tour}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm text-foreground hidden sm:table-cell">{new Date(booking.requestedDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm text-foreground">{booking.groupSize}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm font-semibold text-primary hidden sm:table-cell">${booking.amount.toLocaleString()}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(booking.status)}`}>
                      {getStatusIcon(booking.status)}
                      <span className="capitalize">{booking.status}</span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center justify-end gap-1">
                      {booking.status === 'pending' && (
                        <>
                          <button onClick={() => handleApprove(booking.id)} className="p-1.5 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors" title="Approve"><Check className="w-4 h-4 text-green-600" /></button>
                          <button onClick={() => handleReject(booking.id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors" title="Reject"><X className="w-4 h-4 text-red-500" /></button>
                        </>
                      )}
                      <button onClick={() => handleEdit(booking)} className="p-1.5 hover:bg-secondary rounded-lg transition-colors opacity-0 group-hover:opacity-100" title="Edit"><Edit3 className="w-4 h-4 text-primary" /></button>
                      <button onClick={() => handleDelete(booking.id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors opacity-0 group-hover:opacity-100" title="Delete"><Trash2 className="w-4 h-4 text-red-500" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredBookings.length === 0 && (
          <div className="text-center py-12 sm:py-16">
            <div className="text-4xl mb-4">📋</div>
            <p className="text-lg font-semibold text-foreground mb-2">No Bookings Found</p>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filters</p>
            <button onClick={handleCreateNew} className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors">
              <Plus className="w-4 h-4" /> Create First Booking
            </button>
          </div>
        )}
      </div>

      {/* View Booking Modal */}
      {viewBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setViewBooking(null)}>
          <div className="bg-card rounded-2xl max-w-md w-full border border-border shadow-2xl p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-foreground">Booking Details</h3>
              <button onClick={() => setViewBooking(null)} className="p-1 hover:bg-secondary rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><User className="w-5 h-5 text-primary" /></div>
                <div><div className="font-semibold text-foreground">{viewBooking.clientName}</div><div className="text-xs text-muted-foreground">{viewBooking.clientEmail}</div></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Tour</div><div className="text-sm font-semibold text-foreground">{viewBooking.tour}</div></div>
                <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Destination</div><div className="text-sm font-semibold text-foreground">{viewBooking.destination}</div></div>
                <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Date</div><div className="text-sm font-semibold text-foreground">{new Date(viewBooking.requestedDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div></div>
                <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Group</div><div className="text-sm font-semibold text-foreground">{viewBooking.groupSize} people</div></div>
                <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Amount</div><div className="text-sm font-semibold text-primary">${viewBooking.amount.toLocaleString()}</div></div>
                <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Status</div><div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(viewBooking.status)}`}>{getStatusIcon(viewBooking.status)}<span className="capitalize">{viewBooking.status}</span></div></div>
              </div>
              {viewBooking.notes && <div className="p-3 bg-background border border-border rounded-xl"><div className="text-xs text-muted-foreground mb-1">Notes</div><div className="text-sm text-foreground">{viewBooking.notes}</div></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
