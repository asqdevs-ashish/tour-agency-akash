'use client'

// Cache for AI translations to avoid repeated API calls
const translationCache = new Map<string, string>()

// Supported languages map
const LANGUAGE_MAP: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  fr: 'French',
  de: 'German',
  es: 'Spanish',
  ar: 'Arabic',
  ja: 'Japanese',
  pt: 'Portuguese',
  ru: 'Russian',
  it: 'Italian',
}

interface TranslateOptions {
  text: string
  targetLanguage: string
  sourceLanguage?: string
  forceFresh?: boolean
}

/**
 * Translate text using AI. Caches results in memory and localStorage.
 */
export async function aiTranslate({
  text,
  targetLanguage,
  sourceLanguage = 'English',
  forceFresh = false,
}: TranslateOptions): Promise<string> {
  // Don't translate if target is English (source)
  if (targetLanguage === 'English' || targetLanguage === 'en') {
    return text
  }

  // Normalize language name
  const targetLang = LANGUAGE_MAP[targetLanguage] || targetLanguage

  // Cache key
  const cacheKey = `${targetLang}:${text}`

  // Check memory cache
  if (!forceFresh && translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!
  }

  // Check localStorage cache (expires in 24 hours)
  if (!forceFresh) {
    try {
      const cached = localStorage.getItem(`ai_translate_${cacheKey}`)
      if (cached) {
        const { result, timestamp } = JSON.parse(cached)
        const age = Date.now() - timestamp
        // Cache valid for 24 hours
        if (age < 24 * 60 * 60 * 1000) {
          translationCache.set(cacheKey, result)
          return result
        }
        // Remove expired cache
        localStorage.removeItem(`ai_translate_${cacheKey}`)
      }
    } catch {}
  }

  try {
    const response = await fetch('/api/ai/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        targetLanguage: targetLang,
        sourceLanguage,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.warn('[AI Translate] Failed:', error.error)
      return text // Fallback to original text
    }

    const data = await response.json()
    const translated = data.translatedText || text

    // Cache in memory
    translationCache.set(cacheKey, translated)

    // Cache in localStorage
    try {
      localStorage.setItem(
        `ai_translate_${cacheKey}`,
        JSON.stringify({ result: translated, timestamp: Date.now() })
      )
    } catch {}

    return translated
  } catch (error) {
    console.warn('[AI Translate] Network error:', error)
    return text // Fallback to original text
  }
}

/**
 * Batch translate multiple texts at once (useful for tour content).
 * Returns a map of original text -> translated text.
 */
export async function aiTranslateBatch(
  texts: string[],
  targetLanguage: string,
  sourceLanguage = 'English'
): Promise<Map<string, string>> {
  // Filter out empty texts and already cached ones
  const toTranslate = texts.filter(t => {
    if (!t || !t.trim()) return false
    const targetLang = LANGUAGE_MAP[targetLanguage] || targetLanguage
    const cacheKey = `${targetLang}:${t}`
    if (translationCache.has(cacheKey)) return false
    try {
      const cached = localStorage.getItem(`ai_translate_${cacheKey}`)
      if (cached) {
        const { result, timestamp } = JSON.parse(cached)
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
          translationCache.set(cacheKey, result)
          return false
        }
      }
    } catch {}
    return true
  })

  if (toTranslate.length === 0) {
    // All cached, build result from cache
    const result = new Map<string, string>()
    for (const text of texts) {
      const targetLang = LANGUAGE_MAP[targetLanguage] || targetLanguage
      const cacheKey = `${targetLang}:${text}`
      result.set(text, translationCache.get(cacheKey) || text)
    }
    return result
  }

  // Translate each text individually (Gemini doesn't support batch natively)
  const result = new Map<string, string>()
  for (const text of texts) {
    const translated = await aiTranslate({
      text,
      targetLanguage,
      sourceLanguage,
    })
    result.set(text, translated)
  }

  return result
}

/**
 * Clear the AI translation cache
 */
export function clearTranslationCache() {
  translationCache.clear()
  // Clear localStorage cache
  const keysToRemove: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith('ai_translate_')) {
      keysToRemove.push(key)
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key))
}

/**
 * Get the display name for a locale code
 */
export function getLanguageDisplayName(locale: string): string {
  return LANGUAGE_MAP[locale] || locale
}
