'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'

export interface Review {
  id: string
  tourId: string
  tourName: string
  author: string
  rating: number
  text: string
  date: string
  verified: boolean
}

interface ReviewContextType {
  reviews: Review[]
  addReview: (review: Omit<Review, 'id' | 'date' | 'verified'>) => void
  getTourReviews: (tourId: string) => Review[]
  getAverageRating: (tourId: string) => number
  getReviewCount: (tourId: string) => number
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined)

const SAMPLE_REVIEWS: Review[] = [
  { id: 'r1', tourId: '1', tourName: 'Taj Mahal Tour', author: 'Sarah M.', rating: 5, text: 'Absolutely magical experience! The sunrise view of Taj Mahal was breathtaking. Our guide was incredibly knowledgeable.', date: '2026-05-15', verified: true },
  { id: 'r2', tourId: '1', tourName: 'Taj Mahal Tour', author: 'James K.', rating: 5, text: 'Perfectly organized. Everything from pickup to drop was seamless. Highly recommend!', date: '2026-04-28', verified: true },
  { id: 'r3', tourId: '2', tourName: 'Rajasthan Tour', author: 'Priya S.', rating: 4, text: 'Beautiful palaces and rich culture. The cooking class was a highlight!', date: '2026-05-20', verified: true },
  { id: 'r4', tourId: '3', tourName: 'Kerala Tour', author: 'David L.', rating: 5, text: 'The houseboat experience was unforgettable. Kerala is truly God\'s Own Country.', date: '2026-03-10', verified: true },
  { id: 'r5', tourId: '5', tourName: 'Himalayan Trek', author: 'Anna W.', rating: 5, text: 'Challenging but incredibly rewarding. The views from the top were worth every step!', date: '2026-06-01', verified: true },
]

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tour_reviews')
      if (saved) {
        setReviews([...SAMPLE_REVIEWS, ...JSON.parse(saved)])
      } else {
        setReviews(SAMPLE_REVIEWS)
      }
    } catch {
      setReviews(SAMPLE_REVIEWS)
    }
  }, [])

  useEffect(() => {
    const userReviews = reviews.filter(r => !SAMPLE_REVIEWS.find(s => s.id === r.id))
    if (userReviews.length > 0) {
      try {
        localStorage.setItem('tour_reviews', JSON.stringify(userReviews))
      } catch {}
    }
  }, [reviews])

  const addReview = useCallback((review: Omit<Review, 'id' | 'date' | 'verified'>) => {
    const newReview: Review = {
      ...review,
      id: `rev_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      verified: false,
    }
    setReviews(prev => [newReview, ...prev])
  }, [])

  const getTourReviews = useCallback((tourId: string) => {
    return reviews.filter(r => r.tourId === tourId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [reviews])

  const getAverageRating = useCallback((tourId: string) => {
    const tourReviews = reviews.filter(r => r.tourId === tourId)
    if (tourReviews.length === 0) return 0
    return Math.round((tourReviews.reduce((sum, r) => sum + r.rating, 0) / tourReviews.length) * 10) / 10
  }, [reviews])

  const getReviewCount = useCallback((tourId: string) => {
    return reviews.filter(r => r.tourId === tourId).length
  }, [reviews])

  return (
    <ReviewContext.Provider value={{ reviews, addReview, getTourReviews, getAverageRating, getReviewCount }}>
      {children}
    </ReviewContext.Provider>
  )
}

export function useReviews() {
  const context = useContext(ReviewContext)
  if (!context) {
    return { reviews: [], addReview: () => {}, getTourReviews: () => [], getAverageRating: () => 0, getReviewCount: () => 0 }
  }
  return context
}
