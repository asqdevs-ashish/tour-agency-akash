/**
 * Admin Auto-Translate
 * When admin creates/edits a tour, AI translates content into all supported languages.
 */

const SUPPORTED_LOCALES = ['hi', 'fr', 'de', 'es', 'ar', 'ja', 'pt', 'ru', 'it']

interface TourContent {
  title: string
  overview: string
  location: string
  highlights: string[]
  category: string
}

interface TranslatedTour {
  locale: string
  title: string
  overview: string
  location: string
  highlights: string[]
}

/**
 * Auto-translate tour content into all supported languages.
 * Returns array of translations, one per locale.
 */
export async function translateTourForAllLanguages(tour: TourContent): Promise<TranslatedTour[]> {
  const results: TranslatedTour[] = []

  for (const locale of SUPPORTED_LOCALES) {
    try {
      // Batch all texts for a single locale together
      const textsToTranslate = [
        tour.title,
        tour.overview,
        tour.location,
        ...tour.highlights,
        tour.category,
      ]

      const response = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textsToTranslate.join('\n---SEPARATOR---\n'),
          targetLanguage: locale,
          sourceLanguage: 'English',
        }),
      })

      if (!response.ok) {
        console.warn(`[Admin Translate] Failed for ${locale}:`, await response.text())
        continue
      }

      const data = await response.json()
      const translatedParts = (data.translatedText || '').split('---SEPARATOR---').map((s: string) => s.trim())

      results.push({
        locale,
        title: translatedParts[0] || tour.title,
        overview: translatedParts[1] || tour.overview,
        location: translatedParts[2] || tour.location,
        highlights: translatedParts.slice(3, 3 + tour.highlights.length),
      })
    } catch (error) {
      console.warn(`[Admin Translate] Error for ${locale}:`, error)
    }
  }

  return results
}

/**
 * Save translations to the tour store or API
 * This adds translations to the tour data for multi-language display
 */
export async function saveTourTranslations(
  tourId: string,
  translations: TranslatedTour[]
): Promise<boolean> {
  try {
    await fetch(`/api/admin/tours/${tourId}/translations`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ translations }),
    })
    return true
  } catch {
    // Fallback: save to localStorage for now
    try {
      const existing = JSON.parse(localStorage.getItem('tour_translations') || '{}')
      existing[tourId] = translations
      localStorage.setItem('tour_translations', JSON.stringify(existing))
    } catch {}
    return false
  }
}

/**
 * Get translated content for a tour in a specific locale
 */
export function getTranslatedContent(
  tourId: string,
  locale: string,
  field: 'title' | 'overview' | 'location'
): string | null {
  try {
    const allTranslations = JSON.parse(localStorage.getItem('tour_translations') || '{}')
    const tourTranslations = allTranslations[tourId]
    if (!tourTranslations) return null
    const localeTranslation = tourTranslations.find((t: any) => t.locale === locale)
    return localeTranslation?.[field] || null
  } catch {
    return null
  }
}

/**
 * Get the list of supported locales (excluding English)
 */
export function getSupportedLocales(): { code: string; name: string }[] {
  const names: Record<string, string> = {
    hi: 'हिन्दी', fr: 'Français', de: 'Deutsch', es: 'Español',
    ar: 'العربية', ja: '日本語', pt: 'Português', ru: 'Русский', it: 'Italiano',
  }
  return SUPPORTED_LOCALES.map(code => ({ code, name: names[code] || code }))
}
