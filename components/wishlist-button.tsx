'use client'

import { Heart } from 'lucide-react'
import { useWishlist } from '@/lib/wishlist-store'
import { useState } from 'react'

interface WishlistButtonProps {
  tourId: string
  className?: string
}

export default function WishlistButton({ tourId, className = '' }: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist } = useWishlist()
  const [animating, setAnimating] = useState(false)
  const inWishlist = isInWishlist(tourId)

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleWishlist(tourId)
    setAnimating(true)
    setTimeout(() => setAnimating(false), 300)
  }

  return (
    <button
      onClick={handleClick}
      className={`p-2 rounded-full transition-all cursor-pointer ${
        inWishlist
          ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
          : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/40'
      } ${animating ? 'scale-125' : ''} ${className}`}
      title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart
        className={`w-4 h-4 transition-all ${
          inWishlist ? 'fill-current scale-110' : ''
        } ${animating ? 'animate-bounce' : ''}`}
      />
    </button>
  )
}
