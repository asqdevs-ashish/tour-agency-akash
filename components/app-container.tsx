'use client'

import { useState } from 'react'
import Navbar from '@/components/navbar'
import HeroSection from '@/components/hero-section'
import TrustSection from '@/components/trust-section'
import TourDetailsPage from '@/components/tour-details-page'
import BuildTourWizard from '@/components/build-tour-wizard'
import FloatingAIChat from '@/components/floating-ai-chat'
import CulturalGuide from '@/components/cultural-guide'
import MultiCityBooking from '@/components/multi-city-booking'
import WhatsAppWidget from '@/components/whatsapp-widget'
import InstallPWA from '@/components/install-pwa'
import Footer from '@/components/footer'
import ScrollToTop from '@/components/scroll-to-top'
import { useTranslation } from '@/lib/i18n-context'

export default function AppContainer() {
  const { t } = useTranslation()
  const [currentView, setCurrentView] = useState('home')
  const [filterDestination, setFilterDestination] = useState<string | undefined>()
  const [showMultiCityBooking, setShowMultiCityBooking] = useState(false)
  const handleViewChange = (view: string, destination?: string) => {
    if (destination) {
      setFilterDestination(destination)
    }
    setCurrentView(view)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <div className="flex flex-col">
            <div className="min-h-[calc(100vh-4rem)] lg:min-h-screen relative flex items-center justify-center">
              {/* Smooth gradient transition to next section */}
              <div className="absolute bottom-0 left-0 right-0 h-16 sm:h-24 bg-gradient-to-t from-gray-50 dark:from-[#12121a] to-transparent z-10 pointer-events-none opacity-80" />
              <HeroSection onViewChange={handleViewChange} />
            </div>
            <div className="min-h-fit lg:min-h-screen relative flex items-center justify-center">
              <div className="absolute top-0 left-0 right-0 h-16 sm:h-24 bg-gradient-to-b from-white dark:from-[#0f0f12] to-transparent z-10 pointer-events-none opacity-80" />
              <TrustSection />
            </div>
          </div>
        )
      case 'explore-tours':
        return (
          <div className="animate-fade-in">
            <TourDetailsPage filterDestination={filterDestination} onClearFilter={() => setFilterDestination(undefined)} />
          </div>
        )
      case 'build-custom-tour':
        return (
          <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 bg-gradient-to-br from-orange-50/50 via-background to-yellow-50/50 dark:from-orange-950/10 dark:via-background dark:to-yellow-950/10">
            <div className="max-w-4xl w-full mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-2">{t('app.createYourTour')}</h1>
                <p className="text-muted-foreground text-sm sm:text-base">{t('app.createSubtitle')}</p>
              </div>
              <BuildTourWizard isOpen={true} onClose={() => setCurrentView('home')} />
            </div>
          </div>
        )
      case 'travel-guide':
        return (
          <div className="h-[calc(100vh-4rem)] overflow-y-auto scrollbar-thin animate-fade-in">
            <CulturalGuide />
          </div>
        )
      case 'multi-city':
        return (
          <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 sm:px-6 bg-gradient-to-br from-orange-50/50 via-background to-yellow-50/50 dark:from-orange-950/10 dark:via-background dark:to-yellow-950/10">
            <div className="max-w-4xl w-full mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-2">{t('multiCity.title')}</h1>
                <p className="text-muted-foreground text-sm sm:text-base">{t('multiCity.subtitle')}</p>
              </div>
              <div className="flex justify-center">
                <button
                  onClick={() => setShowMultiCityBooking(true)}
                  className="px-8 py-4 bg-gradient-to-r from-orange-600 to-yellow-600 text-white rounded-2xl text-lg font-bold hover:shadow-xl hover:scale-105 transition-all transform active:scale-95"
                >
                  ✨ {t('multiCity.title')} ✨
                </button>
              </div>
            </div>
            <MultiCityBooking isOpen={showMultiCityBooking} onClose={() => setShowMultiCityBooking(false)} />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <main className="bg-white dark:bg-[#0f0f12] min-h-screen flex flex-col transition-colors duration-300">
      <Navbar currentView={currentView} onViewChange={handleViewChange} />
      <div className="pt-16 flex-grow">
        {renderView()}
      </div>
      <FloatingAIChat />
      <WhatsAppWidget />
      <InstallPWA />
      <ScrollToTop />
      <Footer onViewChange={handleViewChange} />
    </main>
  )
}
