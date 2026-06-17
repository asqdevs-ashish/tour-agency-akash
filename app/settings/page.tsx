'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Bell, Mail, MessageCircle, ShoppingBag, Megaphone, Globe,
  Check, ArrowLeft, Moon, Sun, Volume2, Smartphone
} from 'lucide-react'
import { useUser } from '@/lib/user-store'
import { useTranslation } from '@/lib/i18n-context'

const SETTINGS_KEY = 'customer_settings'

interface NotificationSettings {
  emailBookings: boolean
  emailPromotions: boolean
  whatsappUpdates: boolean
  bookingReminders: boolean
  soundEnabled: boolean
  darkMode: boolean
}

const DEFAULT_SETTINGS: NotificationSettings = {
  emailBookings: true,
  emailPromotions: false,
  whatsappUpdates: true,
  bookingReminders: true,
  soundEnabled: true,
  darkMode: false,
}

function loadSettings(): NotificationSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const saved = localStorage.getItem(SETTINGS_KEY)
    // Sync darkMode from existing theme preference
    const existingTheme = localStorage.getItem('theme')
    const initialDarkMode = existingTheme === 'dark'
    if (saved) {
      const parsed = JSON.parse(saved)
      // Only use saved darkMode if no explicit theme was set
      if (!existingTheme) {
        return { ...DEFAULT_SETTINGS, ...parsed }
      }
      return { ...DEFAULT_SETTINGS, ...parsed, darkMode: initialDarkMode }
    }
    return { ...DEFAULT_SETTINGS, darkMode: initialDarkMode }
  } catch {
    const existingTheme = localStorage.getItem('theme')
    return { ...DEFAULT_SETTINGS, darkMode: existingTheme === 'dark' }
  }
}

function saveSettings(settings: NotificationSettings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) } catch {}
}

export default function SettingsPage() {
  const router = useRouter()
  const { user, isLoggedIn } = useUser()
  const { locale, setLocale, languages } = useTranslation()
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login?tab=customer')
      return
    }
    setSettings(loadSettings())
  }, [isLoggedIn, router])

  // Sync dark mode with settings
  useEffect(() => {
    const html = document.documentElement
    if (settings.darkMode) {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [settings.darkMode])

  if (!isLoggedIn || !user) return null

  const updateSetting = (key: keyof NotificationSettings, value: boolean) => {
    const updated = { ...settings, [key]: value }
    setSettings(updated)
    saveSettings(updated)
    setSaved('Saved!')
    setTimeout(() => setSaved(''), 2000)
  }

  const notificationItems = [
    {
      id: 'emailBookings' as const,
      icon: Mail,
      title: 'Booking Confirmations',
      desc: 'Receive email updates when a booking is confirmed or updated',
      color: 'text-blue-600',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      id: 'emailPromotions' as const,
      icon: Megaphone,
      title: 'Promotional Emails',
      desc: 'Get notified about special offers, new tours, and seasonal deals',
      color: 'text-orange-600',
      bg: 'bg-orange-100 dark:bg-orange-900/30',
    },
    {
      id: 'whatsappUpdates' as const,
      icon: MessageCircle,
      title: 'WhatsApp Alerts',
      desc: 'Receive real-time booking updates via WhatsApp',
      color: 'text-green-600',
      bg: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      id: 'bookingReminders' as const,
      icon: Bell,
      title: 'Booking Reminders',
      desc: 'Get reminders before your upcoming tour dates',
      color: 'text-purple-600',
      bg: 'bg-purple-100 dark:bg-purple-900/30',
    },
  ]

  const systemItems = [
    {
      id: 'soundEnabled' as const,
      icon: Volume2,
      title: 'Notification Sounds',
      desc: 'Play sounds for booking confirmations and alerts',
      color: 'text-yellow-600',
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
    },
    {
      id: 'darkMode' as const,
      icon: settings.darkMode ? Moon : Sun,
      title: 'Dark Mode',
      desc: settings.darkMode ? 'Dark mode is enabled' : 'Switch to dark mode',
      color: 'text-indigo-600',
      bg: 'bg-indigo-100 dark:bg-indigo-900/30',
    },
  ]

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
        checked ? 'bg-orange-600' : 'bg-gray-300 dark:bg-gray-600'
      }`}
    >
      <div
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/profile" className="p-2 hover:bg-secondary rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground text-sm">Customize your preferences</p>
          </div>
          {saved && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium animate-fade-in">
              <Check className="w-3.5 h-3.5" />
              {saved}
            </div>
          )}
        </div>

        {/* Language Section */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Globe className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Language & Region</h3>
              <p className="text-xs text-muted-foreground">Choose your preferred language</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {languages.map(lang => (
              <button
                key={lang.code}
                onClick={() => setLocale(lang.code)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${
                  locale === lang.code
                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 shadow-sm'
                    : 'border-border bg-card hover:border-orange-300 hover:bg-orange-50/50 dark:hover:bg-orange-900/10'
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-foreground truncate">{lang.label}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">{lang.code}</div>
                </div>
                {locale === lang.code && (
                  <Check className="w-3.5 h-3.5 text-orange-600 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-4 p-3 bg-secondary/50 border border-border rounded-xl">
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Note:</strong> Language changes apply to all pages. Some content uses AI-powered translation for dynamic text.
            </p>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Bell className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Notification Preferences</h3>
              <p className="text-xs text-muted-foreground">Control how we notify you</p>
            </div>
          </div>

          <div className="space-y-1">
            {notificationItems.map(item => {
              const Icon = item.icon
              return (
                <div key={item.id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-secondary/50 transition-colors"
                >
                  <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground">{item.title}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </div>
                  <ToggleSwitch
                    checked={settings[item.id]}
                    onChange={v => updateSetting(item.id, v)}
                  />
                </div>
              )
            })}
          </div>
        </div>

        {/* System Preferences */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">System Preferences</h3>
              <p className="text-xs text-muted-foreground">Appearance and behavior</p>
            </div>
          </div>

          <div className="space-y-1">
            {systemItems.map(item => {
              const Icon = item.icon
              return (
                <div key={item.id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-secondary/50 transition-colors"
                >
                  <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground">{item.title}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </div>
                  <ToggleSwitch
                    checked={settings[item.id]}
                    onChange={v => updateSetting(item.id, v)}
                  />
                </div>
              )
            })}
          </div>
        </div>

        {/* Data & Privacy */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Data & Privacy</h3>
              <p className="text-xs text-muted-foreground">Your data is stored locally on this device</p>
            </div>
          </div>

          <div className="p-4 bg-secondary/30 border border-border rounded-xl space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Account Email</span>
              <span className="font-medium text-foreground">{user.email}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Account Created</span>
              <span className="font-medium text-foreground">
                {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Data Storage</span>
              <span className="font-medium text-green-600">Local Only (Browser)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
