'use client'

import { useState, useEffect } from 'react'
import { MessageCircle, X, Phone } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

const WHATSAPP_NUMBER = '917404296309' 
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`

export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useTranslation()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const message = encodeURIComponent(t('whatsapp.message'))
  const whatsappLink = `${WHATSAPP_URL}?text=${message}`

  return (
    <>
      {/* Floating WhatsApp Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-4 sm:left-6 z-30 w-14 h-14 rounded-full shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center"
        style={{ backgroundColor: isOpen ? '#ef4444' : '#25D366' }}
        aria-label="WhatsApp chat"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        )}
      </button>

      {/* Chat Popup */}
      {isOpen && (
        <div className="fixed bottom-24 left-2 sm:left-6 right-2 sm:right-auto w-auto sm:w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl z-30 overflow-hidden border border-gray-200 dark:border-gray-700 animate-fade-in-up">
          {/* Header */}
          <div className="bg-[#25D366] p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">{t('whatsapp.support')}</h3>
                <p className="text-xs text-white/80">{t('whatsapp.repliesIn')}</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4">
            <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-3 text-sm text-gray-700 dark:text-gray-200">
              👋 {t('ai.welcome')}
            </div>
            
            {/* Quick Actions */}
            <div className="space-y-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">{t('whatsapp.quickActions')}</p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 w-full p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">{t('whatsapp.chatOnWhatsapp')}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{t('whatsapp.opensWhatsapp')}</div>
                </div>
                <span className="text-green-600 group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </div>

            {/* Facebook Messenger */}
            <div className="space-y-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">{t('whatsapp.orMessageUs')}</p>
              <a
                href="https://m.me/IndiaTours"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 w-full p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-[#0084FF] flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 6.627 5.373 12 12 12s12-5.373 12-12c0-6.627-5.373-12-12-12zm0 2.4c5.302 0 9.6 4.298 9.6 9.6 0 5.302-4.298 9.6-9.6 9.6-5.302 0-9.6-4.298-9.6-9.6 0-5.302 4.298-9.6 9.6-9.6zM12 6c-4.418 0-8 3.134-8 7 0 2.104 1.072 3.988 2.744 5.168L6.4 20l2.432-1.312C9.504 18.884 10.232 19 12 19c4.418 0 8-3.134 8-7s-3.582-7-8-7zm-1 5l-3 3 4-1.5L16 11l-3-1-2 1z"/>
                  </svg>
                </div>
                <div className="flex-1 text-left">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">{t('whatsapp.facebookMessenger')}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{t('whatsapp.opensMessenger')}</div>
                </div>
                <span className="text-blue-600 group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
