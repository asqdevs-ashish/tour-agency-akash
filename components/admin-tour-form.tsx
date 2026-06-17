'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Plus, Trash2, Upload, Image, Video, Loader } from 'lucide-react'
import type { Tour, ItineraryItem } from '@/lib/tour-store'

interface TourFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (tour: Omit<Tour, 'id' | 'createdAt' | 'updatedAt'>) => void
  onUpload?: (file: File) => Promise<string>
  initialData?: (Tour & { disabledDates: Date[] }) | null
}

const emptyItinerary: ItineraryItem = { day: '', title: '', description: '' }

export default function AdminTourForm({ isOpen, onClose, onSave, onUpload, initialData }: TourFormProps) {
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [duration, setDuration] = useState('')
  const [groupSize, setGroupSize] = useState('')
  const [price, setPrice] = useState(0)
  const [category, setCategory] = useState('Cultural')
  const [overview, setOverview] = useState('')
  const [image, setImage] = useState('')
  const [highlights, setHighlights] = useState<string[]>([''])
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([emptyItinerary])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title)
      setLocation(initialData.location)
      setDuration(initialData.duration)
      setGroupSize(initialData.groupSize)
      setPrice(initialData.price)
      setCategory(initialData.category)
      setOverview(initialData.overview)
      setImage(initialData.image)
      setHighlights(initialData.highlights.length > 0 ? initialData.highlights : [''])
      setItinerary(initialData.itinerary.length > 0 ? initialData.itinerary : [emptyItinerary])
    } else {
      resetForm()
    }
  }, [initialData, isOpen])

  const resetForm = () => {
    setTitle('')
    setLocation('')
    setDuration('')
    setGroupSize('')
    setPrice(0)
    setCategory('Cultural')
    setOverview('')
    setImage('')
    setHighlights([''])
    setItinerary([emptyItinerary])
    setErrors({})
    setUploadProgress('')
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!title.trim()) newErrors.title = 'Title is required'
    if (!location.trim()) newErrors.location = 'Location is required'
    if (!duration.trim()) newErrors.duration = 'Duration is required'
    if (!groupSize.trim()) newErrors.groupSize = 'Group size is required'
    if (price <= 0) newErrors.price = 'Price must be greater than 0'
    if (!overview.trim()) newErrors.overview = 'Overview is required'
    if (!image.trim()) newErrors.image = 'Image is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !onUpload) return

    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')

    if (!isImage && !isVideo) {
      setErrors(prev => ({ ...prev, image: 'Please select an image or video file' }))
      return
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setErrors(prev => ({ ...prev, image: 'File too large. Max 10MB.' }))
      return
    }

    setUploading(true)
    setUploadProgress(isImage ? 'Compressing image...' : 'Uploading video...')

    try {
      // Try client-side compression for images using Canvas API
      let fileToUpload = file

      if (isImage) {
        const compressed = await compressImage(file)
        if (compressed) fileToUpload = compressed
        setUploadProgress('Uploading...')
      }

      const url = await onUpload(fileToUpload)
      setImage(url)
      setUploadProgress('')
    } catch (e) {
      console.error('Upload failed', e)
      setErrors(prev => ({ ...prev, image: 'Upload failed. Please try again.' }))
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Client-side image compression using Canvas
  const compressImage = async (file: File): Promise<File | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new window.Image()
        img.onload = () => {
          // Max dimensions
          const MAX_WIDTH = 1920
          const MAX_HEIGHT = 1080
          let width = img.width
          let height = img.height

          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width
            width = MAX_WIDTH
          }
          if (height > MAX_HEIGHT) {
            width = (width * MAX_HEIGHT) / height
            height = MAX_HEIGHT
          }

          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (!ctx) { resolve(null); return }

          ctx.drawImage(img, 0, 0, width, height)

          // Determine quality based on file size
          let quality = 0.85
          if (file.size > 5 * 1024 * 1024) quality = 0.6
          else if (file.size > 2 * 1024 * 1024) quality = 0.75

          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                })
                resolve(compressedFile)
              } else {
                resolve(null)
              }
            },
            'image/jpeg',
            quality
          )
        }
        img.src = e.target?.result as string
      }
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(file)
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const validHighlights = highlights.filter(h => h.trim())
    const validItinerary = itinerary.filter(item => item.day.trim() && item.title.trim())

    onSave({
      title: title.trim(),
      location: location.trim(),
      duration: duration.trim(),
      groupSize: groupSize.trim(),
      price,
      category,
      overview: overview.trim(),
      image: image.trim(),
      rating: initialData?.rating ?? 4.5,
      reviews: initialData?.reviews ?? 0,
      highlights: validHighlights.length > 0 ? validHighlights : ['Tour experience'],
      itinerary: validItinerary.length > 0 ? validItinerary : [{ day: 'Day 1', title: 'Tour', description: 'Full day experience' }],
      disabledDates: initialData?.disabledDates ?? [],
    })

    resetForm()
    onClose()
  }

  const addHighlight = () => setHighlights(prev => [...prev, ''])
  const removeHighlight = (index: number) => {
    if (highlights.length > 1) setHighlights(prev => prev.filter((_, i) => i !== index))
  }
  const updateHighlight = (index: number, value: string) => {
    setHighlights(prev => prev.map((h, i) => i === index ? value : h))
  }

  const addItineraryItem = () => setItinerary(prev => [...prev, emptyItinerary])
  const removeItineraryItem = (index: number) => {
    if (itinerary.length > 1) setItinerary(prev => prev.filter((_, i) => i !== index))
  }
  const updateItineraryItem = (index: number, field: keyof ItineraryItem, value: string) => {
    setItinerary(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ))
  }

  if (!isOpen) return null

  const CATEGORIES = ['Cultural', 'Heritage', 'Wellness', 'Spiritual', 'Adventure', 'Wildlife', 'Beach', 'Food']

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8">
      <div className="bg-card rounded-2xl max-w-3xl w-full mx-4 border border-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-secondary/30 sticky top-0 rounded-t-2xl">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              {initialData ? 'Edit Tour' : 'Create New Tour'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {initialData ? 'Update tour details' : 'Add a new tour to the catalog'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg transition-colors">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-8 max-h-[70vh] overflow-y-auto">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">Tour Title *</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Taj Mahal Premium Tour"
                  className={`w-full px-4 py-2.5 bg-background border ${errors.title ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30`}
                />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Location *</label>
                <input
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Agra, Uttar Pradesh"
                  className={`w-full px-4 py-2.5 bg-background border ${errors.location ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30`}
                />
                {errors.location && <p className="text-xs text-red-500 mt-1">{errors.location}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Duration *</label>
                <input
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="e.g. 5 Days / 4 Nights"
                  className={`w-full px-4 py-2.5 bg-background border ${errors.duration ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30`}
                />
                {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Group Size *</label>
                <input
                  value={groupSize}
                  onChange={e => setGroupSize(e.target.value)}
                  placeholder="e.g. 2-8 Travelers"
                  className={`w-full px-4 py-2.5 bg-background border ${errors.groupSize ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30`}
                />
                {errors.groupSize && <p className="text-xs text-red-500 mt-1">{errors.groupSize}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Price per Person ($) *</label>
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={e => setPrice(parseInt(e.target.value) || 0)}
                  placeholder="e.g. 1299"
                  className={`w-full px-4 py-2.5 bg-background border ${errors.price ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30`}
                />
                {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
              </div>

              {/* Image Upload */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">Image / Video *</label>
                <div className="flex gap-4 items-start">
                  <div className="flex-1 space-y-2">
                    {/* File Upload Button */}
                    <div className="flex gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className={`flex items-center gap-2 px-4 py-2.5 bg-secondary border border-border rounded-lg cursor-pointer hover:bg-secondary/80 transition-colors text-sm font-medium ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        {uploading ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        {uploading ? uploadProgress : 'Upload from Device'}
                      </label>
                      <span className="text-xs text-muted-foreground self-center">
                        PNG, JPG, WebP, MP4 (max 10MB)
                      </span>
                    </div>

                    {/* Image URL Input */}
                    <div className="flex gap-2">
                      <input
                        value={image}
                        onChange={e => { setImage(e.target.value); setErrors(prev => ({ ...prev, image: '' })) }}
                        placeholder="Or paste image URL..."
                        className={`flex-1 px-4 py-2.5 bg-background border ${errors.image ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30`}
                      />
                    </div>
                    {errors.image && <p className="text-xs text-red-500 mt-1">{errors.image}</p>}
                  </div>

                  {/* Preview */}
                  {image && (
                    <div className="w-24 h-24 rounded-xl overflow-hidden border border-border bg-muted flex-shrink-0 relative group">
                      <img
                        src={image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => setImage('')}
                        className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Overview */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Overview *</label>
            <textarea
              value={overview}
              onChange={e => setOverview(e.target.value)}
              rows={3}
              placeholder="Describe the tour experience..."
              className={`w-full px-4 py-2.5 bg-background border ${errors.overview ? 'border-red-500' : 'border-border'} rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none`}
            />
            {errors.overview && <p className="text-xs text-red-500 mt-1">{errors.overview}</p>}
          </div>

          {/* Highlights */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Highlights</h3>
              <button type="button" onClick={addHighlight} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium">
                <Plus className="w-4 h-4" /> Add Highlight
              </button>
            </div>
            <div className="space-y-2">
              {highlights.map((highlight, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    value={highlight}
                    onChange={e => updateHighlight(i, e.target.value)}
                    placeholder="Tour highlight..."
                    className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button type="button" onClick={() => removeHighlight(i)} className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Itinerary */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Itinerary</h3>
              <button type="button" onClick={addItineraryItem} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium">
                <Plus className="w-4 h-4" /> Add Day
              </button>
            </div>
            <div className="space-y-3">
              {itinerary.map((item, i) => (
                <div key={i} className="bg-secondary/30 border border-border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">Day {i + 1}</span>
                    <button type="button" onClick={() => removeItineraryItem(i)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      value={item.day}
                      onChange={e => updateItineraryItem(i, 'day', e.target.value)}
                      placeholder="Day label (e.g. Day 1)"
                      className="px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
                    />
                    <input
                      value={item.title}
                      onChange={e => updateItineraryItem(i, 'title', e.target.value)}
                      placeholder="Title (e.g. Arrival)"
                      className="px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
                    />
                    <input
                      value={item.description}
                      onChange={e => updateItineraryItem(i, 'description', e.target.value)}
                      placeholder="Description..."
                      className="px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <button type="button" onClick={onClose} className="px-6 py-3 bg-secondary text-foreground border border-border rounded-xl font-semibold hover:bg-secondary/80 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors ml-auto">
              {initialData ? 'Update Tour' : 'Create Tour'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
