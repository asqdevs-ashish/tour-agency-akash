'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { aiTranslate, getLanguageDisplayName } from './ai-translate'

type Locale = 'en' | 'fr' | 'es' | 'de' | 'hi' | 'ja' | 'ar' | 'pt' | 'ru' | 'it'

interface LanguageOption {
  code: Locale
  label: string
  flag: string
}

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (path: string, params?: Record<string, string | number>) => string
  tAI: (text: string, params?: Record<string, string | number>) => Promise<string>
  language: LanguageOption
  languages: LanguageOption[]
  isTranslating: boolean
}

const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
]

const messagesCache = new Map<Locale, Record<string, any>>()

const I18nContext = createContext<I18nContextType | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [messages, setMessages] = useState<Record<string, any>>({})
  const [isTranslating, setIsTranslating] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('locale') as Locale | null
    if (saved && LANGUAGES.some(l => l.code === saved)) {
      setLocaleState(saved)
    }
  }, [])

  useEffect(() => {
    if (messagesCache.has(locale)) {
      setMessages(messagesCache.get(locale)!)
      return
    }
    import(`@/lib/translations/${locale}.json`).then((mod) => {
      const data = mod.default || mod
      messagesCache.set(locale, data)
      setMessages(data)
    }).catch(() => {
      import(`@/lib/translations/en.json`).then((mod) => {
        const data = mod.default || mod
        setMessages(data)
      })
    })
  }, [locale])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem('locale', newLocale)
    const html = document.documentElement
    html.lang = newLocale
    if (newLocale === 'ar') {
      html.dir = 'rtl'
    } else {
      html.dir = 'ltr'
    }
  }, [])

  const getNestedValue = (obj: any, path: string): any => {
    const keys = path.split('.')
    let current = obj
    for (const key of keys) {
      if (current === undefined || current === null) return undefined
      current = current[key]
    }
    return current
  }

  const t = useCallback((path: string, params?: Record<string, string | number>): string => {
    let value = getNestedValue(messages, path)
    if (value === undefined) {
      // Fallback: return path as key identifier
      return path
    }
    if (Array.isArray(value)) {
      return value[0] || path
    }
    if (typeof value === 'object' && !Array.isArray(value)) {
      return path
    }
    let result = String(value)
    if (params) {
      for (const [key, val] of Object.entries(params)) {
        result = result.replace(`{${key}}`, String(val))
      }
    }
    return result
  }, [messages])

  // AI-powered translation for dynamic content not in static JSON
  const tAI = useCallback(async (text: string, params?: Record<string, string | number>): Promise<string> => {
    if (locale === 'en' || !text) return text
    
    setIsTranslating(true)
    try {
      let textToTranslate = text
      if (params) {
        for (const [key, val] of Object.entries(params)) {
          textToTranslate = textToTranslate.replace(`{${key}}`, String(val))
        }
      }
      
      const result = await aiTranslate({
        text: textToTranslate,
        targetLanguage: locale,
      })
      return result
    } catch {
      return text
    } finally {
      setIsTranslating(false)
    }
  }, [locale])

  const language = LANGUAGES.find(l => l.code === locale) || LANGUAGES[0]

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, tAI, language, languages: LANGUAGES, isTranslating }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useTranslation() {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    return { 
      locale: 'en' as Locale, 
      setLocale: () => {}, 
      t: (path: string) => path, 
      tAI: async (text: string) => text,
      language: LANGUAGES[0], 
      languages: LANGUAGES,
      isTranslating: false,
    }
  }
  return ctx
}
