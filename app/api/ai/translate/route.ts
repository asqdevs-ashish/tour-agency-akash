import { NextRequest, NextResponse } from 'next/server'

const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions'

async function translateWithGroq(text: string, targetLanguage: string, sourceLanguage: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY not configured')
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

  const response = await fetch(GROQ_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: `Translate ${sourceLanguage} → ${targetLanguage}. Return ONLY translation. Keep HTML tags, {variables}, emojis, proper nouns.`
        },
        { role: 'user', content: text }
      ],
      temperature: 0.2,
      max_tokens: 2048,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Groq API error: ${err}`)
  }

  const data = await response.json()
  return data?.choices?.[0]?.message?.content?.trim() || text
}

async function translateWithGemini(text: string, targetLanguage: string, sourceLanguage: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured')
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash'

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Translate ${sourceLanguage} → ${targetLanguage}. Return ONLY translation. Keep HTML tags, {variables}, emojis, proper nouns.\n\n${text}` }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
      }),
    }
  )

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Gemini API error: ${err}`)
  }

  const data = await response.json()
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text
}

async function doTranslate(text: string, targetLanguage: string, sourceLanguage: string): Promise<string> {
  const provider = process.env.AI_PROVIDER || 'groq'
  if (provider === 'gemini') {
    return await translateWithGemini(text, targetLanguage, sourceLanguage)
  }
  return await translateWithGroq(text, targetLanguage, sourceLanguage)
}

async function doTranslateWithFallback(text: string, targetLanguage: string, sourceLanguage: string): Promise<string> {
  try {
    return await doTranslate(text, targetLanguage, sourceLanguage)
  } catch (err) {
    console.error('[AI Translate] Primary failed, trying fallback:', err)
    // Try fallback provider
    if (process.env.AI_PROVIDER !== 'gemini' && process.env.GEMINI_API_KEY) {
      try {
        return await translateWithGemini(text, targetLanguage, sourceLanguage)
      } catch {}
    } else if (process.env.GROQ_API_KEY) {
      try {
        return await translateWithGroq(text, targetLanguage, sourceLanguage)
      } catch {}
    }
    throw err
  }
}

export async function POST(request: NextRequest) {
  try {
    const { text, targetLanguage, sourceLanguage = 'English' } = await request.json()
    if (!text) return NextResponse.json({ translatedText: '' })

    const translatedText = await doTranslateWithFallback(text, targetLanguage, sourceLanguage)

    return NextResponse.json({ translatedText, original: text, targetLanguage, provider: process.env.AI_PROVIDER || 'groq' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('[AI Translate] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// Batch translate - directly calls the translate functions
export async function PUT(request: NextRequest) {
  try {
    const { texts, targetLanguage, sourceLanguage = 'English' } = await request.json()
    if (!Array.isArray(texts) || texts.length === 0) {
      return NextResponse.json({ translations: [] })
    }

    const results: string[] = []
    for (const text of texts) {
      try {
        const translated = await doTranslateWithFallback(text, targetLanguage, sourceLanguage)
        results.push(translated)
      } catch {
        results.push(text) // Fallback to original
      }
    }

    return NextResponse.json({ translations: results, targetLanguage })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
