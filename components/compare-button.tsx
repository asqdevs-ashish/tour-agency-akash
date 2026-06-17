'use client'

import { BarChart3, Check } from 'lucide-react'
import { useCompare } from '@/lib/compare-store'
import { useTours } from '@/lib/tour-store'
import Link from 'next/link'

interface CompareButtonProps {
  tourId: string
  className?: string
}

export default function CompareButton({ tourId, className = '' }: CompareButtonProps) {
  const { isInCompare, addToCompare, removeFromCompare, compareList, maxReached } = useCompare()
  const { tours } = useTours()

  const tour = tours.find(t => t.id === tourId)
  const inCompare = isInCompare(tourId)

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (inCompare) {
      removeFromCompare(tourId)
    } else if (tour && !maxReached) {
      addToCompare({
        id: tour.id,
        title: tour.title,
        price: tour.price,
        rating: tour.rating,
        reviews: tour.reviews,
        duration: tour.duration,
        location: tour.location,
        category: tour.category,
        image: tour.image,
        highlights: tour.highlights,
        groupSize: tour.groupSize,
      })
    }
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button
        onClick={handleClick}
        disabled={maxReached && !inCompare}
        className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${
          inCompare
            ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 border border-orange-200 dark:border-orange-800/30'
            : 'bg-secondary/50 text-muted-foreground border border-border/50 hover:bg-secondary'
        } disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        {inCompare ? <Check className="w-3 h-3" /> : <BarChart3 className="w-3 h-3" />}
        {inCompare ? 'Added' : 'Compare'}
      </button>
      {compareList.length > 0 && (
        <Link href="/compare"
          className="text-[10px] text-orange-600 font-medium hover:underline whitespace-nowrap">
          ({compareList.length})
        </Link>
      )}
    </div>
  )
}
