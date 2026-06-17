'use client'

import { useState } from 'react'
import { Star, ThumbsUp, MessageSquare, Send, User, CheckCircle, Sparkles } from 'lucide-react'
import { useReviews, type Review } from '@/lib/review-store'
import { useTranslation } from '@/lib/i18n-context'

interface ReviewSectionProps {
  tourId: string
  tourName: string
}

export default function ReviewSection({ tourId, tourName }: ReviewSectionProps) {
  const { t } = useTranslation()
  const { reviews, addReview, getTourReviews, getAverageRating, getReviewCount } = useReviews()
  const [showForm, setShowForm] = useState(false)
  const [author, setAuthor] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [hoverRating, setHoverRating] = useState(0)

  const tourReviews = getTourReviews(tourId)
  const avgRating = getAverageRating(tourId)
  const reviewCount = getReviewCount(tourId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !text.trim()) return
    addReview({ tourId, tourName, author: author.trim(), rating, text: text.trim() })
    setAuthor('')
    setRating(5)
    setText('')
    setShowForm(false)
  }

  const renderStars = (r: number, interactive = false) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type={interactive ? 'button' : undefined}
          onClick={interactive ? () => setRating(star) : undefined}
          onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
          onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
          className={`${interactive ? 'cursor-pointer transition-transform hover:scale-110' : ''}`}
        >
          <Star className={`w-4 h-4 ${
            star <= (interactive ? hoverRating || rating : r)
              ? 'fill-yellow-400 text-yellow-400'
              : 'text-muted-foreground/30'
          }`} />
        </button>
      ))}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-5 h-5 text-orange-600" />
          <h3 className="text-lg font-bold text-foreground">{t('tours.reviews')} ({reviewCount})</h3>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-orange-600 text-white rounded-xl text-sm font-semibold hover:bg-orange-700 transition-all"
        >
          <Star className="w-3.5 h-3.5" />
          {showForm ? 'Cancel' : 'Write Review'}
        </button>
      </div>

      {/* Average Rating */}
      {reviewCount > 0 && (
        <div className="flex items-center gap-4 p-4 bg-card border border-border/50 rounded-xl">
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground">{avgRating}</div>
            <div className="flex justify-center mt-1">{renderStars(Math.round(avgRating))}</div>
            <div className="text-xs text-muted-foreground mt-1">{reviewCount} reviews</div>
          </div>
          <div className="flex-1">
            {[5, 4, 3, 2, 1].map(star => {
              const count = tourReviews.filter(r => r.rating === star).length
              const pct = reviewCount > 0 ? (count / reviewCount) * 100 : 0
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-8 text-muted-foreground">{star} ★</span>
                  <div className="flex-1 h-1.5 bg-secondary/50 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right text-muted-foreground">{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Review Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 bg-card border border-border/50 rounded-2xl space-y-4 animate-fade-in-up">
          <h4 className="font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-500" />
            Share Your Experience
          </h4>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Rating:</span>
            {renderStars(rating, true)}
          </div>
          <div>
            <input type="text" value={author} onChange={e => setAuthor(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-2.5 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm" required />
          </div>
          <div>
            <textarea value={text} onChange={e => setText(e.target.value)}
              placeholder="Share your experience... What did you love? Any tips for other travelers?"
              rows={3} className="w-full px-4 py-2.5 bg-secondary border border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm resize-none" required />
          </div>
          <button type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-semibold hover:bg-orange-700 transition-all ml-auto">
            <Send className="w-3.5 h-3.5" /> Submit Review
          </button>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {tourReviews.slice(0, 10).map(review => (
          <div key={review.id} className="p-4 bg-card border border-border/50 rounded-xl hover:shadow-sm transition-all">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 flex items-center justify-center">
                  <User className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <div className="font-semibold text-foreground text-sm">{review.author}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{review.date}</span>
                    {review.verified && (
                      <span className="flex items-center gap-0.5 text-[10px] text-green-600 font-medium">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {renderStars(review.rating)}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{review.text}</p>
            <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
              <button className="flex items-center gap-1 hover:text-foreground transition-colors">
                <ThumbsUp className="w-3.5 h-3.5" /> Helpful
              </button>
            </div>
          </div>
        ))}
        {tourReviews.length === 0 && !showForm && (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No reviews yet. Be the first to share your experience!</p>
          </div>
        )}
      </div>
    </div>
  )
}
