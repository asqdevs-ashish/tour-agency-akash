'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Edit3, Trash2, Eye, MapPin, Clock, Users, Star, DollarSign } from 'lucide-react'
import AdminTourForm from '@/components/admin-tour-form'

interface Tour {
  id: string
  title: string
  rating: number
  reviews: number
  location: string
  duration: string
  groupSize: string
  price: number
  overview: string
  highlights: string[]
  itinerary: { day: string; title: string; description: string }[]
  image: string
  category: string
  disabledDates: string[]
  createdAt: Date
  updatedAt: Date
}

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)
  const [editingTour, setEditingTour] = useState<Tour | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [viewingTour, setViewingTour] = useState<Tour | null>(null)

  useEffect(() => {
    fetchTours()
  }, [])

  const fetchTours = async () => {
    try {
      const res = await fetch('/api/admin/tours')
      if (res.ok) {
        const data = await res.json()
        setTours(data.tours)
      }
    } catch (e) {
      console.error('Failed to load tours', e)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['all', ...new Set(tours.map(t => t.category))]

  const filteredTours = tours.filter(tour => {
    const matchesSearch = tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tour.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || tour.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const handleCreate = () => {
    setEditingTour(null)
    setShowForm(true)
  }

  const handleEdit = (tour: Tour) => {
    setEditingTour(tour)
    setShowForm(true)
  }

  const handleSave = async (data: any) => {
    try {
      if (editingTour) {
        const res = await fetch(`/api/admin/tours/${editingTour.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        if (res.ok) {
          await fetchTours()
        }
      } else {
        const res = await fetch('/api/admin/tours', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        if (res.ok) {
          await fetchTours()
        }
      }
    } catch (e) {
      console.error('Failed to save tour', e)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/tours/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setTours(prev => prev.filter(t => t.id !== id))
      }
    } catch (e) {
      console.error('Failed to delete tour', e)
    }
    setShowDeleteConfirm(null)
  }

  const handleUpload = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    })
    if (res.ok) {
      const data = await res.json()
      return data.url
    }
    throw new Error('Upload failed')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  const stats = {
    total: tours.length,
    avgPrice: tours.length > 0 ? Math.round(tours.reduce((sum, t) => sum + t.price, 0) / tours.length) : 0,
    avgRating: tours.length > 0 ? (tours.reduce((sum, t) => sum + t.rating, 0) / tours.length).toFixed(1) : '0',
    categories: new Set(tours.map(t => t.category)).size,
  }

  return (
    <div className="p-4 sm:p-6 min-h-full">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">Total Tours</span>
            <Star className="w-4 h-4 text-accent" />
          </div>
          <div className="text-3xl font-bold text-foreground">{stats.total}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">Avg Price</span>
            <DollarSign className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold text-primary">${stats.avgPrice}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">Avg Rating</span>
            <Star className="w-4 h-4 text-yellow-500" />
          </div>
          <div className="text-3xl font-bold text-foreground">{stats.avgRating}★</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">Categories</span>
            <MapPin className="w-4 h-4 text-accent" />
          </div>
          <div className="text-3xl font-bold text-foreground">{stats.categories}</div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tours by name or location..."
            className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all capitalize ${
                categoryFilter === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border text-foreground hover:border-primary/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Tour
        </button>
      </div>

      {/* Tour Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTours.map(tour => (
          <div key={tour.id} className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-all group">
            {/* Image */}
            <div className="aspect-video bg-muted relative overflow-hidden">
              <img
                src={tour.image}
                alt={tour.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-3 left-3">
                <span className="px-3 py-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full text-xs font-semibold text-foreground">
                  {tour.category}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
              <div>
                <h3 className="font-bold text-foreground text-lg leading-tight mb-2 line-clamp-2">{tour.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  {tour.location}
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {tour.duration}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {tour.groupSize}
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  {tour.rating}
                </div>
              </div>

              {/* Price & Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div>
                  <span className="text-xs text-muted-foreground">From</span>
                  <div className="text-xl font-bold text-primary">${tour.price}</div>
                  <span className="text-xs text-muted-foreground">per person</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setViewingTour(tour)}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => handleEdit(tour)}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4 text-primary" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(tour.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTours.length === 0 && (
        <div className="text-center py-10 sm:py-16">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-lg font-semibold text-foreground mb-2">No Tours Found</p>
          <p className="text-muted-foreground mb-6">
            {searchQuery || categoryFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Create your first tour to get started'}
          </p>
          {!searchQuery && categoryFilter === 'all' && (
            <button onClick={handleCreate} className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors">
              <Plus className="w-4 h-4" />
              Create First Tour
            </button>
          )}
        </div>
      )}

      {/* Tour Preview Modal */}
      {viewingTour && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setViewingTour(null)}>
          <div className="bg-card rounded-2xl max-w-2xl w-full border border-border shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="aspect-video bg-muted relative">
              <img src={viewingTour.image} alt={viewingTour.title} className="w-full h-full object-cover rounded-t-2xl" />
              <button onClick={() => setViewingTour(null)} className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-colors">
                ✕
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">{viewingTour.title}</h2>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {viewingTour.location}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {viewingTour.duration}</span>
                  <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {viewingTour.groupSize}</span>
                  <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /> {viewingTour.rating} ({viewingTour.reviews})</span>
                </div>
              </div>
              <p className="text-muted-foreground">{viewingTour.overview}</p>
              <div>
                <h3 className="font-semibold text-foreground mb-3">Highlights</h3>
                <ul className="space-y-2">
                  {viewingTour.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-primary mt-0.5">•</span> {h}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-2xl font-bold text-primary">${viewingTour.price} <span className="text-sm text-muted-foreground font-normal">/ person</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Tour Form Modal */}
      <AdminTourForm
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingTour(null) }}
        onSave={handleSave}
        onUpload={handleUpload}
        initialData={editingTour ? {
          ...editingTour,
          disabledDates: editingTour.disabledDates.map(d => new Date(d)),
        } : null}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-2xl max-w-md w-full border border-border shadow-2xl p-6 text-center space-y-6">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground mb-2">Delete Tour?</h3>
              <p className="text-muted-foreground text-sm">
                This action cannot be undone. This will permanently delete this tour from the catalog.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 bg-secondary text-foreground border border-border rounded-lg font-semibold hover:bg-secondary/80 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
              >
                Delete Tour
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
