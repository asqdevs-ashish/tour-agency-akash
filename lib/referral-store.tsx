'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'

interface Referral {
  code: string
  referrerName: string
  discountPercent: number
  referrerReward: number
  usedCount: number
  createdAt: string
}

interface ReferralContextType {
  referral: Referral | null
  generateReferral: (name: string) => string
  getReferralLink: () => string
  shareViaWhatsApp: () => void
  shareViaEmail: () => void
  copyLink: () => Promise<boolean>
}

const ReferralContext = createContext<ReferralContextType | undefined>(undefined)

export function ReferralProvider({ children }: { children: ReactNode }) {
  const [referral, setReferral] = useState<Referral | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('referral_code')
      if (saved) setReferral(JSON.parse(saved))
    } catch {}
  }, [])

  const generateReferral = useCallback((name: string) => {
    const code = `INDIA${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    const newReferral: Referral = {
      code,
      referrerName: name,
      discountPercent: 10,
      referrerReward: 50,
      usedCount: 0,
      createdAt: new Date().toISOString(),
    }
    setReferral(newReferral)
    try { localStorage.setItem('referral_code', JSON.stringify(newReferral)) } catch {}
    return code
  }, [])

  const getReferralLink = useCallback(() => {
    if (!referral) return ''
    const base = typeof window !== 'undefined' ? window.location.origin : ''
    return `${base}/?ref=${referral.code}`
  }, [referral])

  const shareViaWhatsApp = useCallback(() => {
    const link = getReferralLink()
    const msg = encodeURIComponent(
      `🎉 Explore India with me! Get ${referral?.discountPercent || 10}% OFF on premium tours.\n\n` +
      `Use my referral link:\n${link}\n\n` +
      `🇮🇳 India Tours — Curated travel experiences`
    )
    window.open(`https://wa.me/?text=${msg}`, '_blank')
  }, [getReferralLink, referral])

  const shareViaEmail = useCallback(() => {
    const link = getReferralLink()
    const subject = encodeURIComponent('Explore India with ₹₹ OFF!')
    const body = encodeURIComponent(
      `Hey!\n\nI've been using India Tours and love it! Get ${referral?.discountPercent || 10}% OFF on your booking.\n\n` +
      `Use my link: ${link}\n\nHappy travels! 🌏`
    )
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank')
  }, [getReferralLink, referral])

  const copyLink = useCallback(async () => {
    const link = getReferralLink()
    if (!link) return false
    try {
      await navigator.clipboard.writeText(link)
      return true
    } catch {
      return false
    }
  }, [getReferralLink])

  return (
    <ReferralContext.Provider value={{ referral, generateReferral, getReferralLink, shareViaWhatsApp, shareViaEmail, copyLink }}>
      {children}
    </ReferralContext.Provider>
  )
}

export function useReferral() {
  const ctx = useContext(ReferralContext)
  if (!ctx) return { referral: null, generateReferral: () => '', getReferralLink: () => '', shareViaWhatsApp: () => {}, shareViaEmail: () => {}, copyLink: async () => false }
  return ctx
}
