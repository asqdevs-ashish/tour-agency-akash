'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'

interface WishlistContextType {
  wishlist: string[]
  addToWishlist: (tourId: string) => void
  removeFromWishlist: (tourId: string) => void
  isInWishlist: (tourId: string) => boolean
  toggleWishlist: (tourId: string) => void
  clearWishlist: () => void
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>([])

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('wishlist')
      if (saved) {
        setWishlist(JSON.parse(saved))
      }
    } catch {}
  }, [])

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('wishlist', JSON.stringify(wishlist))
    } catch {}
  }, [wishlist])

  const addToWishlist = useCallback((tourId: string) => {
    setWishlist(prev => prev.includes(tourId) ? prev : [...prev, tourId])
  }, [])

  const removeFromWishlist = useCallback((tourId: string) => {
    setWishlist(prev => prev.filter(id => id !== tourId))
  }, [])

  const isInWishlist = useCallback((tourId: string) => {
    return wishlist.includes(tourId)
  }, [wishlist])

  const toggleWishlist = useCallback((tourId: string) => {
    setWishlist(prev => prev.includes(tourId) ? prev.filter(id => id !== tourId) : [...prev, tourId])
  }, [])

  const clearWishlist = useCallback(() => {
    setWishlist([])
  }, [])

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, toggleWishlist, clearWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
