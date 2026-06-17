'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X, Save, Search, Edit3, Trash2, CalendarRange } from 'lucide-react'

interface BlockedDate {
  id: string
  date: string
  reason: string
  createdAt: string
}

export default function AdminAvailabilityCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 1))
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([
    { id: '1', date: '2026-07-05', reason: 'Peak Season - Fully Booked', createdAt: new Date().toISOString() },
    { id: '2', date: '2026-07-12', reason: 'Maintenance', createdAt: new Date().toISOString() },
    { id: '3', date: '2026-07-20', reason: 'Holiday - Diwali', createdAt: new Date().toISOString() },
  ])
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newReason, setNewReason] = useState('')
  const [batchStart, setBatchStart] = useState('')
  const [batchEnd, setBatchEnd] = useState('')
  const [batchReason, setBatchReason] = useState('')
  const [showBatchForm, setShowBatchForm] = useState(false)

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()

  const blockedSet = new Set(blockedDates.map(b => b.date))

  const days: (number | null)[] = [
    ...Array.from({ length: firstDayOfMonth }, () => null as null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const formatDateStr = (day: number) => {
    const m = String(currentDate.getMonth() + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${currentDate.getFullYear()}-${m}-${d}`
  }

  const handleDateClick = (day: number) => {
    const dateStr = formatDateStr(day)
    setSelectedDate(dateStr)
    const existing = blockedDates.find(b => b.date === dateStr)
    if (existing) {
      setReason(existing.reason)
      setEditId(existing.id)
    } else {
      setReason('')
      setEditId(null)
    }
  }

  const handleToggleBlock = () => {
    if (!selectedDate) return
    if (editId) {
      // Update
      setBlockedDates(prev => prev.map(b =>
        b.id === editId ? { ...b, reason } : b
      ))
    } else {
      // Add new
      const newBlock: BlockedDate = {
        id: Date.now().toString(),
        date: selectedDate,
        reason: reason || 'Blocked',
        createdAt: new Date().toISOString(),
      }
      setBlockedDates(prev => [...prev, newBlock])
    }
    setSelectedDate(null)
    setReason('')
    setEditId(null)
  }

  const handleUnblock = (id: string) => {
    setBlockedDates(prev => prev.filter(b => b.id !== id))
    if (selectedDate) {
      const stillBlocked = blockedDates.find(b => b.date === selectedDate && b.id !== id)
      if (!stillBlocked) {
        setSelectedDate(null)
        setReason('')
        setEditId(null)
      }
    }
  }

  const handleAddSingle = () => {
    if (!newDate || !newReason) return
    const newBlock: BlockedDate = {
      id: Date.now().toString(),
      date: newDate,
      reason: newReason,
      createdAt: new Date().toISOString(),
    }
    setBlockedDates(prev => [...prev, newBlock])
    setNewDate('')
    setNewReason('')
    setShowAddForm(false)
  }

  const handleBatchAdd = () => {
    if (!batchStart || !batchEnd || !batchReason) return
    const start = new Date(batchStart)
    const end = new Date(batchEnd)
    const newBlocks: BlockedDate[] = []
    const current = new Date(start)
    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0]
      if (!blockedSet.has(dateStr)) {
        newBlocks.push({
          id: `batch-${Date.now()}-${newBlocks.length}`,
          date: dateStr,
          reason: batchReason,
          createdAt: new Date().toISOString(),
        })
      }
      current.setDate(current.getDate() + 1)
    }
    setBlockedDates(prev => [...prev, ...newBlocks])
    setBatchStart('')
    setBatchEnd('')
    setBatchReason('')
    setShowBatchForm(false)
  }

  const filteredBlocked = blockedDates.filter(b =>
    b.date.includes(searchQuery) || b.reason.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => a.date.localeCompare(b.date))

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  const monthYear = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  const availableDays = daysInMonth - blockedDates.filter(b => {
    const bDate = new Date(b.date)
    return bDate.getMonth() === currentDate.getMonth() && bDate.getFullYear() === currentDate.getFullYear()
  }).length

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all">
          <div className="text-xs text-muted-foreground mb-1">Total Days</div>
          <div className="text-2xl sm:text-3xl font-bold text-foreground">{daysInMonth}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all">
          <div className="text-xs text-muted-foreground mb-1">Available</div>
          <div className="text-2xl sm:text-3xl font-bold text-green-600">{availableDays}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all">
          <div className="text-xs text-muted-foreground mb-1">Blocked</div>
          <div className="text-2xl sm:text-3xl font-bold text-red-500">{daysInMonth - availableDays}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-all">
          <div className="text-xs text-muted-foreground mb-1">Availability</div>
          <div className="text-2xl sm:text-3xl font-bold text-primary">{Math.round((availableDays / daysInMonth) * 100)}%</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setShowAddForm(!showAddForm)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all duration-200 hover:scale-105 active:scale-95">
          <Plus className="w-4 h-4" /> Block Single Date
        </button>
        <button onClick={() => setShowBatchForm(!showBatchForm)} className="flex items-center gap-2 px-4 py-2 bg-secondary text-foreground border border-border rounded-xl text-sm font-semibold hover:bg-secondary/80 transition-all duration-200 hover:scale-105 active:scale-95">
          <CalendarRange className="w-4 h-4" /> Block Date Range
        </button>
      </div>

      {/* Add Single Date Form */}
      {showAddForm && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Block Single Date</h3>
            <button onClick={() => setShowAddForm(false)} className="p-1 hover:bg-secondary rounded-lg"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="px-4 py-2 bg-background border border-border rounded-lg text-foreground" />
            <input type="text" value={newReason} onChange={e => setNewReason(e.target.value)} placeholder="Reason for blocking..." className="sm:col-span-1 px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground" />
            <button onClick={handleAddSingle} disabled={!newDate || !newReason} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all">
              <Save className="w-4 h-4 inline mr-1" /> Save
            </button>
          </div>
        </div>
      )}

      {/* Batch Date Range Form */}
      {showBatchForm && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Block Date Range (Batch)</h3>
            <button onClick={() => setShowBatchForm(false)} className="p-1 hover:bg-secondary rounded-lg"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Start Date</label>
              <input type="date" value={batchStart} onChange={e => setBatchStart(e.target.value)} className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">End Date</label>
              <input type="date" value={batchEnd} onChange={e => setBatchEnd(e.target.value)} className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Reason</label>
              <input type="text" value={batchReason} onChange={e => setBatchReason(e.target.value)} placeholder="e.g. Holiday Season" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground" />
            </div>
            <div className="flex items-end">
              <button onClick={handleBatchAdd} disabled={!batchStart || !batchEnd || !batchReason} className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all">
                Block Range
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{monthYear}</h2>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 hover:bg-secondary rounded-lg transition-all hover:scale-105"><ChevronLeft className="w-5 h-5" /></button>
              <button onClick={nextMonth} className="p-2 hover:bg-secondary rounded-lg transition-all hover:scale-105"><ChevronRight className="w-5 h-5" /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-3 sm:gap-2 sm:mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-[10px] sm:text-xs font-semibold text-muted-foreground py-1 sm:py-2">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 sm:gap-2">
            {days.map((day, index) => {
              if (day === null) return <div key={`empty-${index}`} />
              const dateStr = formatDateStr(day)
              const isBlocked = blockedSet.has(dateStr)
              const isSelected = selectedDate === dateStr
              const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear()

              return (
                <button
                  key={day}
                  onClick={() => handleDateClick(day)}
                  className={`aspect-square flex flex-col items-center justify-center rounded-lg text-[11px] sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    isSelected ? 'ring-2 ring-primary ring-offset-1 sm:ring-offset-2' : ''
                  } ${
                    isBlocked
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:ring-2 hover:ring-red-300'
                      : isToday
                      ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                      : 'bg-secondary text-foreground hover:bg-secondary/80 hover:ring-2 hover:ring-primary/30'
                  }`}
                >
                  <span className="leading-none">{day}</span>
                  {isBlocked && <span className="text-[7px] sm:text-[8px] leading-none mt-px">✗</span>}
                </button>
              )
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-2"><div className="w-5 h-5 rounded bg-secondary" /><span className="text-xs text-foreground">Available</span></div>
            <div className="flex items-center gap-2"><div className="w-5 h-5 rounded bg-red-100 dark:bg-red-900/30 border border-red-300" /><span className="text-xs text-foreground">Blocked</span></div>
            <div className="flex items-center gap-2"><div className="w-5 h-5 rounded bg-orange-100 dark:bg-orange-900/30" /><span className="text-xs text-foreground">Today</span></div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Edit Selected Date */}
          {selectedDate && (
            <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 space-y-4 animate-fade-in">
              <div>
                <h3 className="text-lg font-bold text-foreground mb-1">Manage Date</h3>
                <p className="text-sm text-muted-foreground">{new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
              </div>
              {blockedSet.has(selectedDate) ? (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
                  <div className="font-semibold text-red-700 dark:text-red-400">✗ BLOCKED</div>
                </div>
              ) : (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center">
                  <div className="font-semibold text-green-700 dark:text-green-400">✓ AVAILABLE</div>
                </div>
              )}
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2">Reason / Notes</label>
                <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder={editId ? 'Update reason...' : 'Enter reason to block...'} className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none text-sm" rows={3} />
              </div>
              <div className="flex gap-2">
                {!blockedSet.has(selectedDate) && (
                  <button onClick={handleToggleBlock} className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-all hover:scale-[1.02] active:scale-95">
                    Block Date
                  </button>
                )}
                {editId && (
                  <>
                    <button onClick={() => handleUnblock(editId)} className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all hover:scale-[1.02] active:scale-95">
                      Unblock Date
                    </button>
                    <button onClick={handleToggleBlock} className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all">
                      Update Reason
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Blocked Dates List */}
          <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">Blocked Dates</h3>
              <span className="text-xs text-muted-foreground">{blockedDates.length} total</span>
            </div>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search blocked dates..." className="w-full pl-9 pr-3 py-2 bg-background border border-border rounded-lg text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
              {filteredBlocked.length > 0 ? filteredBlocked.map(b => (
                <div key={b.id} className="flex items-center justify-between p-3 bg-background border border-border rounded-lg hover:bg-secondary/30 transition-colors group">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-foreground">{new Date(b.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div className="text-xs text-muted-foreground truncate">{b.reason}</div>
                  </div>
                  <button onClick={() => handleUnblock(b.id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  </button>
                </div>
              )) : <p className="text-xs text-muted-foreground text-center py-4">No blocked dates found</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
