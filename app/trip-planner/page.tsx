'use client'

import { useState } from 'react'
import { Sparkles, Send, Compass, Clock, MapPin, Sun, Mountain, Landmark, Palmtree, UtensilsCrossed, Loader2 } from 'lucide-react'
import Link from 'next/link'

export default function TripPlannerPage() {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const suggestions = [
    { icon: '🏛️', text: '7-day cultural tour of Rajasthan with luxury stays' },
    { icon: '🧘', text: '10-day wellness retreat in Kerala with Ayurveda' },
    { icon: '🏔️', text: '5-day budget trekking in Himachal Pradesh' },
    { icon: '🕌', text: 'Spiritual journey: Varanasi, Bodhgaya, Rishikesh' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setLoading(true)
    setError('')
    setResult('')

    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `You are a travel expert for India. Create a detailed travel itinerary based on this request: "${prompt}"

Format your response with:
1. A catchy title
2. Duration & Budget estimate
3. Day-by-day itinerary (if multi-day) or highlights
4. Best time to visit
5. Pro tips

Use emojis and markdown formatting to make it engaging. Keep it practical and actionable.`,
          targetLanguage: 'English',
        }),
      })

      const data = await res.json()
      if (data.error) {
        setError('AI service temporarily unavailable. Please try again later.')
      } else {
        setResult(data.translatedText)
      }
    } catch {
      setError('Failed to connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Compass className="w-8 h-8 text-orange-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">AI Trip Planner</h1>
          <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
            Describe your dream trip and let AI create a personalized itinerary for you
          </p>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="bg-card border border-border/50 rounded-2xl p-2 flex items-start gap-2 shadow-sm">
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g. I want a 7-day cultural tour of Rajasthan with luxury hotels and authentic food experiences..."
              rows={2}
              className="flex-1 px-4 py-3 bg-transparent text-foreground placeholder-muted-foreground text-sm resize-none focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="p-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </form>

        {/* Suggestions */}
        <div className="mb-8">
          <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">Try These Ideas:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => setPrompt(s.text)}
                className="flex items-center gap-2 p-3 bg-card border border-border/50 rounded-xl hover:border-orange-300/50 hover:bg-orange-50/50 dark:hover:bg-orange-900/10 transition-all text-left text-sm text-muted-foreground hover:text-foreground">
                <span className="text-lg">{s.icon}</span>
                <span>{s.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30 rounded-xl text-sm text-red-700 dark:text-red-400 mb-6">
            {error}
          </div>
        )}

        {/* Result */}
        {loading && (
          <div className="bg-card border border-border/50 rounded-2xl p-8 text-center animate-pulse">
            <Loader2 className="w-8 h-8 text-orange-600 mx-auto mb-3 animate-spin" />
            <p className="text-sm text-muted-foreground">Planning your perfect trip...</p>
          </div>
        )}

        {result && !loading && (
          <div className="bg-card border border-border/50 rounded-2xl p-6 sm:p-8 shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-orange-600" />
              <h2 className="text-lg font-bold text-foreground">Your AI Travel Plan</h2>
            </div>
            <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {result}
            </div>
            <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Plan generated by AI • Verify details before booking</p>
              <Link href="/tours"
                className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-semibold hover:bg-orange-700 transition-all">
                Browse Tours
              </Link>
            </div>
          </div>
        )}

        {/* Info */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: '⏰', label: 'Duration', desc: 'Any length' },
            { icon: '💰', label: 'Budget', desc: 'Any range' },
            { icon: '📍', label: 'Destinations', desc: 'Anywhere in India' },
            { icon: '🎯', label: 'Style', desc: 'Any travel style' },
          ].map((item, i) => (
            <div key={i} className="p-3 bg-card border border-border/50 rounded-xl text-center">
              <div className="text-lg mb-1">{item.icon}</div>
              <div className="font-semibold text-foreground text-xs">{item.label}</div>
              <div className="text-[10px] text-muted-foreground">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
