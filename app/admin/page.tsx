'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area,
} from 'recharts'
import {
  DollarSign, Star, TrendingUp,
  Package, Calendar, MessageCircle, Gift,
  ArrowUpRight, ArrowDownRight, RefreshCw, Activity,
  Users, Clock, Zap, Wifi, WifiOff, Volume2,
} from 'lucide-react'
import { getComboBookings } from '@/lib/multi-city-booking'

interface TourData {
  id: string
  title: string
  rating: number
  price: number
  category: string
  location: string
  duration: string
  image: string
  createdAt: string
}

interface LiveStats {
  activeVisitors: number
  todayBookings: number
  todayRevenue: number
  pendingRequests: number
  lastUpdated: Date
  connectionStatus: 'connected' | 'connecting' | 'offline'
}

const COLORS = ['#f97316', '#8b5cf6', '#22c55e', '#3b82f6', '#ef4444', '#eab308']

// Simulate real-time data changes
function generateLiveStats(prev: LiveStats): LiveStats {
  return {
    activeVisitors: Math.max(3, prev.activeVisitors + Math.floor(Math.random() * 5) - 2),
    todayBookings: prev.todayBookings + (Math.random() > 0.6 ? 1 : 0),
    todayRevenue: prev.todayRevenue + (Math.random() > 0.7 ? Math.floor(Math.random() * 500) + 100 : 0),
    pendingRequests: Math.max(0, prev.pendingRequests + Math.floor(Math.random() * 3) - 1),
    lastUpdated: new Date(),
    connectionStatus: 'connected',
  }
}

export default function AdminDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [tours, setTours] = useState<TourData[]>([])
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshInterval] = useState(15000) // 15 seconds
  const [liveStats, setLiveStats] = useState<LiveStats>({
    activeVisitors: 12,
    todayBookings: 3,
    todayRevenue: 5897,
    pendingRequests: 2,
    lastUpdated: new Date(),
    connectionStatus: 'connected',
  })
  const [statsAnimate, setStatsAnimate] = useState<string | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [comboData, setComboData] = useState({ total: 0, pending: 0, confirmed: 0, revenue: 0 })
  const [timeSeriesData] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      time: `${i * 30}m`,
      visitors: Math.floor(Math.random() * 20) + 5,
      bookings: Math.floor(Math.random() * 4),
    }))
  )

  const fetchTours = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/tours')
      if (res.ok) {
        const data = await res.json()
        setTours(data.tours)
      }
    } catch (e) {
      console.error('Failed to fetch tours', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Load combo bookings
  const loadCombos = useCallback(() => {
    try {
      const bookings = getComboBookings()
      setComboData({
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        confirmed: bookings.filter(b => b.status === 'confirmed').length,
        revenue: bookings.reduce((s, b) => s + b.finalAmount, 0),
      })
    } catch {}
  }, [])

  useEffect(() => {
    if (status === 'authenticated') {
      loadCombos()
    }
  }, [status, loadCombos])

  // Initial auth + data load
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }
    if (status === 'authenticated') {
      fetchTours()
    }
  }, [status, router, fetchTours])

  // Auto-refresh polling for tour data
  useEffect(() => {
    if (!autoRefresh || status !== 'authenticated') return
    const interval = setInterval(fetchTours, refreshInterval)
    return () => clearInterval(interval)
  }, [autoRefresh, fetchTours, refreshInterval, status])

  // Auto-refresh polling for live stats with animations
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      setLiveStats(prev => {
        const next = generateLiveStats(prev)
        // Track which stats changed for animation
        const changed: string[] = []
        if (next.todayBookings !== prev.todayBookings) changed.push('bookings')
        if (next.todayRevenue !== prev.todayRevenue) changed.push('revenue')
        if (next.pendingRequests !== prev.pendingRequests) changed.push('pending')
        if (next.activeVisitors !== prev.activeVisitors) changed.push('visitors')
        if (changed.length > 0) {
          setStatsAnimate(changed.join(','))
          if (soundEnabled) {
            import('@/lib/sounds').then(({ playNotificationSound }) => playNotificationSound())
          }
          setTimeout(() => setStatsAnimate(null), 1500)
        }
        return next
      })
    }, 8000) // Live stats update more frequently
    return () => clearInterval(interval)
  }, [autoRefresh, soundEnabled])

  const handleManualRefresh = async () => {
    setLiveStats(prev => ({ ...prev, connectionStatus: 'connecting' }))
    await fetchTours()
    setLiveStats(prev => ({ ...prev, connectionStatus: 'connected', lastUpdated: new Date() }))
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse-soft">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Calculate stats
  const totalTours = tours.length
  const avgPrice = tours.length > 0
    ? Math.round(tours.reduce((s, t) => s + t.price, 0) / tours.length)
    : 0
  const avgRating = tours.length > 0
    ? (tours.reduce((s, t) => s + t.rating, 0) / tours.length).toFixed(1)
    : '0'
  const totalRevenue = tours.reduce((s, t) => s + t.price * 10, 0)

  // Chart data
  const categoryData = tours.reduce((acc: { name: string; value: number }[], tour) => {
    const existing = acc.find(a => a.name === tour.category)
    if (existing) existing.value++
    else acc.push({ name: tour.category, value: 1 })
    return acc
  }, [])

  const priceRanges = [
    { range: '$0-500', count: 0 }, { range: '$500-1K', count: 0 },
    { range: '$1K-1.5K', count: 0 }, { range: '$1.5K-2K', count: 0 }, { range: '$2K+', count: 0 },
  ]
  tours.forEach(tour => {
    if (tour.price < 500) priceRanges[0].count++
    else if (tour.price < 1000) priceRanges[1].count++
    else if (tour.price < 1500) priceRanges[2].count++
    else if (tour.price < 2000) priceRanges[3].count++
    else priceRanges[4].count++
  })

  const ratingData = [
    { name: '4.5★+', count: tours.filter(t => t.rating >= 4.5).length },
    { name: '4.0-4.4★', count: tours.filter(t => t.rating >= 4.0 && t.rating < 4.5).length },
    { name: '< 4.0★', count: tours.filter(t => t.rating < 4.0).length },
  ]

  // timeSeriesData is initialized in useState above - stable data, no jitter

  const statsCards = [
    {
      title: 'Total Tours',
      value: totalTours,
      icon: Package,
      change: '+0',
      changeType: 'neutral' as const,
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-900/20',
    },
    {
      title: 'Avg Price',
      value: `$${avgPrice}`,
      icon: DollarSign,
      change: '+5%',
      changeType: 'up' as const,
      color: 'text-green-600',
      bg: 'bg-green-50 dark:bg-green-900/20',
    },
    {
      title: 'Avg Rating',
      value: `${avgRating}★`,
      icon: Star,
      change: '+0.1',
      changeType: 'up' as const,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    },
    {
      title: 'Est. Revenue',
      value: `$${totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      change: '+12%',
      changeType: 'up' as const,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
  ]

  const timeSinceUpdate = () => {
    const diff = Date.now() - liveStats.lastUpdated.getTime()
    if (diff < 1000) return 'just now'
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`
    return `${Math.floor(diff / 60000)}m ago`
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 min-h-full animate-fade-in">
      {/* Top Bar - Live Status + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Dashboard {session?.user?.name ? `— ${session.user.name}` : ''} 👋
          </h2>
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            <span>You have <strong>{totalTours}</strong> tours in your catalog</span>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Connection Status */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
            liveStats.connectionStatus === 'connected'
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
              : liveStats.connectionStatus === 'connecting'
              ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}>
            {liveStats.connectionStatus === 'connected' ? (
              <><Wifi className="w-3 h-3" /> Live</>
            ) : liveStats.connectionStatus === 'connecting' ? (
              <><RefreshCw className="w-3 h-3 animate-spin" /> Syncing</>
            ) : (
              <><WifiOff className="w-3 h-3" /> Offline</>
            )}
          </div>

          {/* Last Updated */}
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span suppressHydrationWarning>{timeSinceUpdate()}</span>
          </div>

          {/* Auto-refresh Toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`relative w-10 h-5 rounded-full transition-colors ${autoRefresh ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
            title={autoRefresh ? 'Auto-refresh on' : 'Auto-refresh off'}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${autoRefresh ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-medium transition-all hover:scale-105 active:scale-95 ${
              soundEnabled ? 'bg-background border-border text-foreground' : 'bg-muted border-border/50 text-muted-foreground'
            }`}
            title={soundEnabled ? 'Notification sounds on' : 'Notification sounds off'}
          >
            <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? '' : 'opacity-50'}`} />
          </button>

          {/* Manual Refresh */}
          <button
            onClick={handleManualRefresh}
            disabled={liveStats.connectionStatus === 'connecting'}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-background border border-border rounded-lg text-xs font-medium text-foreground hover:bg-secondary transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${liveStats.connectionStatus === 'connecting' ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Visitors', value: liveStats.activeVisitors, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', key: 'visitors' },
          { label: "Today's Bookings", value: liveStats.todayBookings, icon: Calendar, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20', key: 'bookings' },
          { label: "Today's Revenue", value: `$${liveStats.todayRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-primary', bg: 'bg-orange-50 dark:bg-orange-900/20', key: 'revenue' },
          { label: 'Pending Requests', value: liveStats.pendingRequests, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20', key: 'pending' },
        ].map((stat, i) => {
          const Icon = stat.icon
          const isAnimated = statsAnimate?.includes(stat.key)
          return (
            <div
              key={stat.key}
              className={`bg-card border border-border rounded-xl p-3 sm:p-4 transition-all duration-500 ${
                isAnimated ? 'ring-2 ring-primary/30 scale-[1.02] shadow-lg' : 'hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-medium ${
                  isAnimated ? 'text-primary animate-pulse' : 'text-muted-foreground'
                }`}>
                  {isAnimated && <Activity className="w-3 h-3" />}
                  Live
                </div>
              </div>
              <div className={`text-lg sm:text-xl font-bold text-foreground transition-all duration-500 ${
                isAnimated ? 'scale-110 text-primary' : ''
              }`}>
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          )
        })}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {statsCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.title} className="bg-card border border-border rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-xl ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div className={`flex items-center gap-0.5 text-xs font-medium ${
                  (stat as any).changeType === 'up' ? 'text-green-600' :
                  (stat as any).changeType === 'down' ? 'text-red-600' : 'text-muted-foreground'
                }`}>
                  {(stat as any).changeType === 'up' && <ArrowUpRight className="w-3 h-3" />}
                  {(stat as any).changeType === 'down' && <ArrowDownRight className="w-3 h-3" />}
                  {stat.change}
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">{stat.title}</div>
            </div>
          )
        })}
      </div>

      {/* Combo Bookings Stats Widget */}
      <div className="bg-gradient-to-br from-purple-50 to-orange-50 dark:from-purple-950/20 dark:to-orange-950/20 border border-purple-200/50 dark:border-purple-800/20 rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Gift className="w-5 h-5 text-purple-600" />
              Combo Bookings
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium">
                {comboData.total} total
              </span>
            </h3>
            <p className="text-sm text-muted-foreground">Multi-city tour package bookings overview</p>
          </div>
          <a href="/admin/combos" className="text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors flex items-center gap-1">
            Manage Combos →
          </a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Packages', value: comboData.total, icon: Gift, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
            { label: 'Confirmed', value: comboData.confirmed, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
            { label: 'Pending', value: comboData.pending, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
            { label: 'Revenue', value: `$${comboData.revenue.toLocaleString()}`, icon: DollarSign, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
          ].map((stat, i) => {
            const Icon = stat.icon
            return (
              <div key={i} className="bg-white/60 dark:bg-card/60 backdrop-blur-sm border border-purple-100 dark:border-purple-800/30 rounded-xl p-3 sm:p-4 hover:shadow-md transition-all">
                <div className={`p-2 rounded-lg ${stat.bg} w-fit mb-2`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div className="text-lg sm:text-xl font-bold text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Live Visitors Area Chart */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Live Visitors
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                {liveStats.activeVisitors} now
              </span>
            </h3>
            <p className="text-sm text-muted-foreground">Real-time visitor activity (last 6 hours)</p>
          </div>
        </div>
        <div className="h-48 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData}>
              <defs>
                <linearGradient id="visitorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px' }}
              />
              <Area type="monotone" dataKey="visitors" stroke="#f97316" strokeWidth={2} fill="url(#visitorGradient)" />
              <Area type="monotone" dataKey="bookings" stroke="#22c55e" strokeWidth={2} fill="none" strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Price Distribution */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-foreground mb-1">Price Distribution</h3>
          <p className="text-sm text-muted-foreground mb-6">Tour pricing breakdown by range</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceRanges}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="range" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-foreground mb-1">Categories</h3>
          <p className="text-sm text-muted-foreground mb-6">Tour distribution by category</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value"
                  label={({ name, percent }: any) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`}
                >
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rating */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-foreground mb-1">Rating Overview</h3>
          <p className="text-sm text-muted-foreground mb-6">Tour quality distribution</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tour Growth */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-foreground mb-1">Tour Growth</h3>
          <p className="text-sm text-muted-foreground mb-6">Tours created over time</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[
                { month: 'Jan', tours: 1 }, { month: 'Feb', tours: 1 },
                { month: 'Mar', tours: 1 }, { month: 'Apr', tours: 1 },
                { month: 'May', tours: 1 }, { month: 'Jun', tours: 0 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="tours" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Tours Table */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Recent Tours</h3>
            <p className="text-sm text-muted-foreground">Latest tours in your catalog</p>
          </div>
          <a href="/admin/tours" className="text-sm text-orange-600 hover:text-orange-700 font-medium transition-colors">
            View All →
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Tour</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Price</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Rating</th>
              </tr>
            </thead>
            <tbody>
              {tours.slice(0, 5).map(tour => (
                <tr key={tour.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        <img src={tour.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate max-w-[200px]">{tour.title}</div>
                        <div className="text-xs text-muted-foreground">{tour.location}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-secondary text-foreground font-medium">{tour.category}</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-foreground">${tour.price}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-sm text-yellow-600">
                      <Star className="w-3.5 h-3.5 fill-current" /> {tour.rating}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Status Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-card border border-border rounded-xl text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${liveStats.connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            <span>System Online</span>
          </div>
          <span className="text-border">|</span>
          <span>Auto-refresh: {autoRefresh ? `${refreshInterval / 1000}s` : 'Off'}</span>
          <span className="text-border hidden sm:inline">|</span>
          <span className="hidden sm:inline">Last sync: <span suppressHydrationWarning>{liveStats.lastUpdated.toLocaleTimeString()}</span></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="w-3 h-3 text-yellow-500" />
          <span>All systems operational</span>
        </div>
      </div>
    </div>
  )
}
