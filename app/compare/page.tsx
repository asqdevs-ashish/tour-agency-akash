'use client'

import { useCompare } from '@/lib/compare-store'
import { useTours } from '@/lib/tour-store'
import Link from 'next/link'
import { X, ArrowLeft, Star, Clock, Users, MapPin, CheckCircle2 } from 'lucide-react'

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare()
  const { tours } = useTours()

  // Enhance compare items with full tour data
  const fullTours = compareList.map(c => {
    const tour = tours.find(t => t.id === c.id)
    return tour || c
  }).filter(Boolean)

  const allHighlights = [...new Set(fullTours.flatMap(t => t?.highlights || []))]

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-secondary rounded-xl transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Compare Tours</h1>
              <p className="text-sm text-muted-foreground">{fullTours.length} tour(s) selected</p>
            </div>
          </div>
          {fullTours.length > 0 && (
            <button onClick={clearCompare}
              className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl font-medium transition-all">
              Clear All
            </button>
          )}
        </div>

        {fullTours.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">No Tours to Compare</h2>
            <p className="text-muted-foreground mb-6">Add tours to compare by clicking the compare button on any tour card.</p>
            <Link href="/tours"
              className="inline-flex px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
              Browse Tours
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="w-48 p-4 text-left text-sm font-semibold text-muted-foreground uppercase">Features</th>
                  {fullTours.map((tour, i) => (
                    <th key={i} className="p-4 text-center min-w-[240px]">
                      <div className="relative">
                        <button onClick={() => removeFromCompare(tour.id)}
                          className="absolute -top-2 -right-2 p-1 bg-card border border-border rounded-full hover:bg-red-50 hover:border-red-200 transition-all z-10">
                          <X className="w-3.5 h-3.5 text-muted-foreground hover:text-red-500" />
                        </button>
                        <img src={tour.image} alt={tour.title} className="w-full aspect-[4/3] object-cover rounded-xl mb-3" />
                        <h3 className="font-semibold text-foreground text-sm line-clamp-2">{tour.title}</h3>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Price */}
                <tr className="border-t border-border/50">
                  <td className="p-4 text-sm font-semibold text-foreground">Price</td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center">
                      <span className="text-2xl font-bold text-orange-600">${tour.price}</span>
                      <span className="text-xs text-muted-foreground">/person</span>
                    </td>
                  ))}
                </tr>

                {/* Rating */}
                <tr className="border-t border-border/50 bg-secondary/20">
                  <td className="p-4 text-sm font-semibold text-foreground">Rating</td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold text-foreground">{tour.rating}</span>
                        <span className="text-xs text-muted-foreground">({tour.reviews})</span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Duration */}
                <tr className="border-t border-border/50">
                  <td className="p-4 text-sm font-semibold text-foreground">
                    <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground" /> Duration</div>
                  </td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center font-medium text-foreground">{tour.duration}</td>
                  ))}
                </tr>

                {/* Group Size */}
                <tr className="border-t border-border/50 bg-secondary/20">
                  <td className="p-4 text-sm font-semibold text-foreground">
                    <div className="flex items-center gap-2"><Users className="w-4 h-4 text-muted-foreground" /> Group</div>
                  </td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center font-medium text-foreground">{tour.groupSize}</td>
                  ))}
                </tr>

                {/* Location */}
                <tr className="border-t border-border/50">
                  <td className="p-4 text-sm font-semibold text-foreground">
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" /> Location</div>
                  </td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center font-medium text-foreground">{tour.location}</td>
                  ))}
                </tr>

                {/* Category */}
                <tr className="border-t border-border/50 bg-secondary/20">
                  <td className="p-4 text-sm font-semibold text-foreground">Category</td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center">
                      <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/20 text-orange-600 rounded-full text-xs font-medium">
                        {tour.category}
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Highlights */}
                <tr className="border-t border-border/50">
                  <td className="p-4 text-sm font-semibold text-foreground align-top">Highlights</td>
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 align-top">
                      <div className="space-y-1.5">
                        {(tour.highlights || []).slice(0, 5).map((h, j) => (
                          <div key={j} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-xs text-muted-foreground">{h}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* CTA */}
                <tr className="border-t border-border/50">
                  <td className="p-4" />
                  {fullTours.map((tour, i) => (
                    <td key={i} className="p-4 text-center">
                      <Link href={`/tours`}
                        className="inline-flex px-6 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-semibold hover:bg-orange-700 transition-all">
                        Book Now
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
