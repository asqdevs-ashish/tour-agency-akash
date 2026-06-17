'use client'

import { Heart, Star, Globe, ArrowRight, BookOpen } from 'lucide-react'
import { useTours } from '@/lib/tour-store'
import { useTranslation } from '@/lib/i18n-context'

interface FooterProps {
  onViewChange?: (view: string, destination?: string) => void
}

const DESTINATIONS = [
  { name: 'Delhi', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=200&h=150&fit=crop' },
  { name: 'Agra', image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=200&h=150&fit=crop' },
  { name: 'Jaipur', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=200&h=150&fit=crop' },
  { name: 'Udaipur', image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=200&h=150&fit=crop' },
]

export default function Footer({ onViewChange }: FooterProps) {
  const { tours } = useTours()
  const { t } = useTranslation()

  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-gray-950 to-black dark:from-black dark:via-gray-950 dark:to-gray-900 text-white transition-colors overflow-hidden">
      {/* Top decorative gradient line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-accent to-orange-500" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-8 sm:mb-12">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-600/20">
                <span className="text-lg sm:text-xl">🇮🇳</span>
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">India Tours</span>
              </div>
            </div>
            <p className="text-gray-400 dark:text-gray-500 leading-relaxed text-sm sm:text-base">
              {t('footer.description')}
            </p>
            <div className="flex gap-3 pt-2">
              <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-orange-600/20 border border-white/10 hover:border-orange-500/30 transition-all duration-200 flex items-center justify-center cursor-pointer group hover:scale-110">
                <Heart className="w-4 h-4 text-gray-400 group-hover:text-orange-400 transition-colors" />
              </button>
              <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-orange-600/20 border border-white/10 hover:border-orange-500/30 transition-all duration-200 flex items-center justify-center cursor-pointer group hover:scale-110">
                <Star className="w-4 h-4 text-gray-400 group-hover:text-yellow-400 transition-colors" />
              </button>
              <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-orange-600/20 border border-white/10 hover:border-orange-500/30 transition-all duration-200 flex items-center justify-center cursor-pointer group hover:scale-110">
                <Globe className="w-4 h-4 text-gray-400 group-hover:text-blue-400 transition-colors" />
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-base sm:text-lg mb-4 sm:mb-5 text-white">{t('footer.quickLinks')}</h3>
            <ul className="space-y-3">
              <li>
                <button onClick={() => onViewChange?.('home')} className="text-gray-400 dark:text-gray-500 hover:text-white transition-all duration-200 cursor-pointer flex items-center gap-2 group">
                  <ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-orange-400" />
                  <span className="group-hover:translate-x-1 transition-transform">{t('nav.home')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange?.('explore-tours')} className="text-gray-400 dark:text-gray-500 hover:text-white transition-all duration-200 cursor-pointer flex items-center gap-2 group">
                  <ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-orange-400" />
                  <span className="group-hover:translate-x-1 transition-transform">{t('nav.exploreTours')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange?.('build-custom-tour')} className="text-gray-400 dark:text-gray-500 hover:text-white transition-all duration-200 cursor-pointer flex items-center gap-2 group">
                  <ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-orange-400" />
                  <span className="group-hover:translate-x-1 transition-transform">{t('nav.buildCustomTour')}</span>
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange?.('travel-guide')} className="text-gray-400 dark:text-gray-500 hover:text-white transition-all duration-200 cursor-pointer flex items-center gap-2 group">
                  <ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-orange-400" />
                  <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    Travel Guide
                  </span>
                </button>
              </li>
            </ul>
          </div>

          {/* Popular Destinations */}
          <div>
            <h3 className="font-semibold text-base sm:text-lg mb-4 sm:mb-5 text-white">{t('footer.popularDestinations')}</h3>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {DESTINATIONS.map((dest) => (
                <button
                  key={dest.name}
                  onClick={() => onViewChange?.('explore-tours', dest.name.toLowerCase())}
                  className="group relative rounded-xl overflow-hidden aspect-[4/3] bg-gray-800 cursor-pointer ring-1 ring-white/10 hover:ring-orange-500/50 transition-all duration-300"
                >
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <span className="text-white font-semibold text-xs sm:text-sm block leading-tight group-hover:text-orange-300 transition-colors">{dest.name}</span>
                    <span className="text-white/50 text-[10px] sm:text-xs">{t('footer.viewTours')} →</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Popular Tours */}
          <div>
            <h3 className="font-semibold text-base sm:text-lg mb-4 sm:mb-5 text-white">{t('footer.popularTours')}</h3>
            <ul className="space-y-3">
              {tours.slice(0, 5).map((tour) => (
                <li key={tour.id}>
                  <button
                    onClick={() => {
                      const city = tour.location.split(',')[0].trim().toLowerCase()
                      onViewChange?.('explore-tours', city)
                    }}
                    className="text-gray-400 dark:text-gray-500 hover:text-white transition-all duration-200 cursor-pointer flex items-center gap-2 group text-left w-full"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500/50 group-hover:bg-orange-400 transition-colors flex-shrink-0" />
                    <span className="truncate text-sm group-hover:translate-x-0.5 transition-transform">{tour.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              &copy; 2026 India Tours. {t('footer.rights')}
            </p>
            <div className="flex flex-wrap gap-6 text-sm text-gray-500">
              <button onClick={() => onViewChange?.('home')} className="hover:text-white transition-colors duration-200 cursor-pointer">
                {t('footer.privacy')}
              </button>
              <button onClick={() => onViewChange?.('home')} className="hover:text-white transition-colors duration-200 cursor-pointer">
                {t('footer.terms')}
              </button>
              <button onClick={() => onViewChange?.('home')} className="hover:text-white transition-colors duration-200 cursor-pointer">
                {t('footer.contact')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
