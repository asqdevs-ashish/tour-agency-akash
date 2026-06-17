'use client'

import { useEffect, useState } from 'react'
import { X, Download, Smartphone } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const { t } = useTranslation()

  useEffect(() => {
    // Check if already installed (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsStandalone(true)
      return
    }

    // Check iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    setIsIOS(isIOSDevice)

    // Handle beforeinstallprompt for Android/Chrome
    const handler = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsInstallable(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    // Check if already installed
    if (localStorage.getItem('pwa-dismissed')) {
      setDismissed(true)
    }

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setDeferredPrompt(null)
      setIsInstallable(false)
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    localStorage.setItem('pwa-dismissed', 'true')
  }

  if (isStandalone || dismissed) return null

  // iOS instruction banner
  if (isIOS && !dismissed) {
    return (
      <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl p-4 animate-fade-in-up">
        <button onClick={handleDismiss} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h4 className="font-semibold text-sm text-foreground mb-1">{t('pwa.iosTitle')}</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t('pwa.iosDesc')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Android/Chrome install banner
  if (!isInstallable || !deferredPrompt) return null

  return (
    <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl p-4 animate-fade-in-up">
      <button onClick={handleDismiss} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
          <Download className="w-5 h-5 text-orange-600" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-sm text-foreground mb-1">{t('pwa.installTitle')}</h4>
          <p className="text-xs text-muted-foreground mb-3">{t('pwa.installDesc')}</p>
          <div className="flex gap-2">
            <button
              onClick={handleInstall}
              className="px-4 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-semibold hover:bg-orange-700 transition-colors"
            >
              {t('pwa.installBtn')}
            </button>
            <button
              onClick={handleDismiss}
              className="px-4 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {t('pwa.notNow')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
