'use client'

import { useTranslation } from '@/lib/i18n-context'

interface HeroSectionProps {
  onViewChange?: (view: string) => void
}

export default function HeroSection({ onViewChange }: HeroSectionProps) {
  const { t } = useTranslation()

  return (
    <section className="relative w-full min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#0f0f12] transition-colors duration-300 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 -right-40 w-80 h-80 bg-orange-100 dark:bg-orange-900/10 rounded-full blur-3xl opacity-60" />
      <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-yellow-100 dark:bg-yellow-900/10 rounded-full blur-3xl opacity-40" />
      
      <div className="max-w-7xl w-full mx-auto z-10 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="flex flex-col gap-6 lg:gap-8">
            <div className="space-y-4">
              <div className="inline-block">
                <span className="px-4 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-sm font-semibold shadow-sm animate-fade-in"
                  dangerouslySetInnerHTML={{ __html: t('hero.badge') }}
                />
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight text-balance"
                dangerouslySetInnerHTML={{ __html: t('hero.title') }}
              />
              <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed text-balance max-w-xl">
                {t('hero.subtitle')}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                onClick={() => onViewChange?.('explore-tours')}
                className="group px-6 py-3 sm:px-8 sm:py-3.5 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 dark:hover:bg-orange-500 transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-orange-600/25 dark:hover:shadow-orange-500/25 text-sm sm:text-base cursor-pointer flex items-center gap-2 active:scale-[0.97]"
              >
                <span>{t('hero.exploreBtn')}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
              <button
                onClick={() => onViewChange?.('build-custom-tour')}
                className="px-6 py-3 sm:px-8 sm:py-3.5 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300 text-sm sm:text-base cursor-pointer active:scale-[0.97]"
              >
                {t('hero.buildBtn')}
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-4">
              <div className="group">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-orange-600 dark:text-orange-400 group-hover:scale-105 transition-transform origin-left">500+</div>
                <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t('hero.statsTours')}</div>
              </div>
              <div className="group">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-orange-600 dark:text-orange-400 group-hover:scale-105 transition-transform origin-left">50K+</div>
                <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t('hero.statsTravelers')}</div>
              </div>
              <div className="group">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-orange-600 dark:text-orange-400 group-hover:scale-105 transition-transform origin-left">4.9★</div>
                <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t('hero.statsRating')}</div>
              </div>
            </div>
          </div>

          {/* Right - Hero Image */}
          <div className="relative h-full min-h-[250px] lg:min-h-[450px] flex items-center">
            <div className="w-full aspect-[4/3] lg:aspect-auto lg:h-[450px] bg-gradient-to-br from-orange-100 dark:from-orange-900/20 to-orange-200 dark:to-orange-900/10 rounded-2xl overflow-hidden shadow-2xl border border-orange-200 dark:border-orange-900/20 relative group">
              <img
                src="https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=600&fit=crop"
                alt="Taj Mahal India landscape"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent dark:opacity-100 opacity-0 transition-opacity" />
            </div>
            {/* Floating card */}
            <div className="absolute -bottom-4 -left-4 lg:-bottom-6 lg:-left-6 bg-white dark:bg-gray-800 rounded-xl p-3 lg:p-4 shadow-xl border border-gray-200 dark:border-gray-700 max-w-[200px] lg:max-w-xs transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hidden md:block">
              <div className="flex items-center gap-2 lg:gap-3 mb-2">
                <div className="w-8 h-8 lg:w-12 lg:h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                  <span className="text-lg lg:text-2xl">🏛️</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-xs lg:text-sm">{t('hero.tajMahalTour')}</div>
                  <div className="text-[10px] lg:text-xs text-gray-600 dark:text-gray-400">{t('hero.premiumExperience')}</div>
                </div>
              </div>
              <div className="text-orange-600 dark:text-orange-400 font-semibold text-xs lg:text-sm">{t('hero.startingFrom')} $1,299</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="flex flex-col items-center gap-1.5 opacity-70 hover:opacity-100 transition-opacity">
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-widest">{t('hero.scroll')}</span>
          <div className="w-5 h-8 border-2 border-gray-400 dark:border-gray-600 rounded-full flex justify-center">
            <div className="w-1.5 h-3 bg-orange-500 dark:bg-orange-400 rounded-full mt-2 animate-scroll-dot" />
          </div>
        </div>
      </div>
    </section>
  )
}
