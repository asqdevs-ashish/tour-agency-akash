'use client'

import { Star, Play } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

interface Review {
  id: string
  author: string
  rating: number
  text: string
  image: string
  type: 'text' | 'video'
}

const REVIEWS: Review[] = [
  { id: '1', author: 'review1', rating: 5, text: 'review1', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop', type: 'text' },
  { id: '2', author: 'review2', rating: 5, text: 'review2', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop', type: 'text' },
  { id: '3', author: 'review3', rating: 5, text: 'review3', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop', type: 'video' },
  { id: '4', author: 'review4', rating: 5, text: 'review4', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop', type: 'text' },
  { id: '5', author: 'review5', rating: 5, text: 'review5', image: 'https://images.unsplash.com/photo-1517531173449-c814a6fc8cc5?w=80&h=80&fit=crop', type: 'video' },
  { id: '6', author: 'review6', rating: 5, text: 'review6', image: 'https://images.unsplash.com/photo-1519085360771-9852ef158dba?w=80&h=80&fit=crop', type: 'text' },
]

export default function TrustSection() {
  const { t } = useTranslation()

  const badges = [
    { icon: '⭐', label: t('trust.badge1'), value: t('trust.badge1sub') },
    { icon: '🌍', label: t('trust.badge2'), value: t('trust.badge2sub') },
    { icon: '✓', label: t('trust.badge3'), value: t('trust.badge3sub') },
    { icon: '🏆', label: t('trust.badge4'), value: t('trust.badge4sub') },
  ]

  return (
    <section className="relative min-h-full py-16 sm:py-20 flex items-center justify-center bg-gray-50 dark:bg-[#12121a] transition-colors duration-300 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 -left-40 w-80 h-80 bg-yellow-100 dark:bg-yellow-900/10 rounded-full blur-3xl opacity-40" />
      <div className="absolute bottom-0 -right-40 w-80 h-80 bg-orange-100 dark:bg-orange-900/10 rounded-full blur-3xl opacity-30" />
      
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 z-10">
        {/* Header */}
        <div className="text-center mb-10 lg:mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 text-balance"
            dangerouslySetInnerHTML={{ __html: t('trust.title') }}
          />
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {t('trust.subtitle')}
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {REVIEWS.map((review, idx) => (
            <div
              key={review.id}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 lg:p-6 hover:shadow-lg dark:hover:shadow-orange-500/10 transition-all duration-300 hover:border-orange-300 dark:hover:border-orange-600 group relative hover:-translate-y-1"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              {/* Video Badge */}
              {review.type === 'video' && (
                <div className="absolute top-4 right-4 bg-orange-100 dark:bg-orange-900/30 backdrop-blur-sm px-2.5 py-1.5 rounded-full flex items-center gap-1 border border-orange-200 dark:border-orange-700">
                  <Play className="w-3 h-3 fill-orange-600 dark:fill-orange-400 text-orange-600 dark:text-orange-400" />
                  <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">{t('trust.video')}</span>
                </div>
              )}

              {/* Review Content */}
              <div className="space-y-3 lg:space-y-4">
                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 lg:w-5 lg:h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>

                {/* Text */}
                <p className="text-sm lg:text-base text-gray-700 dark:text-gray-300 leading-relaxed text-balance line-clamp-4">{t(`trust.${review.text}`)}</p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <img
                    src={review.image}
                    alt={review.author}
                    className="w-8 h-8 lg:w-10 lg:h-10 rounded-full object-cover ring-2 ring-orange-200 dark:ring-orange-800"
                  />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-xs lg:text-sm">{t(`trust.author${review.author.slice(-1)}`)}</div>
                    <div className="text-[10px] lg:text-xs text-gray-500 dark:text-gray-400">{t('trust.verified')}</div>
                  </div>
                </div>

                {/* Thumbnail for video reviews */}
                {review.type === 'video' && (
                  <div className="relative group/video cursor-pointer overflow-hidden rounded-lg">
                    <div className="aspect-video bg-gradient-to-br from-orange-100 dark:from-orange-900/20 to-yellow-100 dark:to-orange-900/10 flex items-center justify-center">
                      <img
                        src="https://images.unsplash.com/photo-1549887534-7eeb1e1e4f2e?w=300&h=200&fit=crop"
                        alt="Video thumbnail"
                        className="w-full h-full object-cover group-hover/video:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover/video:bg-black/40 transition-colors">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover/video:scale-110 transition-transform">
                        <Play className="w-5 h-5 lg:w-6 lg:h-6 fill-white text-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Badges/Trust Indicators */}
        <div className="mt-8 lg:mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
          {badges.map((badge, i) => (
            <div key={i} className="text-center p-3 lg:p-4 bg-white dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="text-3xl lg:text-4xl mb-2">{badge.icon}</div>
              <div className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm">{badge.label}</div>
              <div className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-400 mt-1">{badge.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
