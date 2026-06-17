'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'

interface CompareItem {
  id: string
  title: string
  price: number
  rating: number
  reviews: number
  duration: string
  location: string
  category: string
  image: string
  highlights: string[]
  groupSize: string
}

interface CompareContextType {
  compareList: CompareItem[]
  addToCompare: (item: CompareItem) => void
  removeFromCompare: (id: string) => void
  isInCompare: (id: string) => boolean
  clearCompare: () => void
  maxReached: boolean
}

const MAX_COMPARE = 3

const CompareContext = createContext<CompareContextType | undefined>(undefined)

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<CompareItem[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('compare_list')
      if (saved) setCompareList(JSON.parse(saved))
    } catch {}
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('compare_list', JSON.stringify(compareList))
    } catch {}
  }, [compareList])

  const addToCompare = useCallback((item: CompareItem) => {
    setCompareList(prev => {
      if (prev.length >= MAX_COMPARE) return prev
      if (prev.find(i => i.id === item.id)) return prev
      return [...prev, item]
    })
  }, [])

  const removeFromCompare = useCallback((id: string) => {
    setCompareList(prev => prev.filter(i => i.id !== id))
  }, [])

  const isInCompare = useCallback((id: string) => {
    return compareList.some(i => i.id === id)
  }, [compareList])

  const clearCompare = useCallback(() => setCompareList([]), [])

  const maxReached = compareList.length >= MAX_COMPARE

  return (
    <CompareContext.Provider value={{ compareList, addToCompare, removeFromCompare, isInCompare, clearCompare, maxReached }}>
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) return { compareList: [], addToCompare: () => {}, removeFromCompare: () => {}, isInCompare: () => false, clearCompare: () => {}, maxReached: false }
  return ctx
}
