'use client'

import { useState } from 'react'
import { 
  Sun, Luggage, Users, UtensilsCrossed, Shield, ChevronDown, 
  Check, MapPin, CloudSun, ScrollText 
} from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

const PACKING_ITEMS = [
  { key: 'clothing', icon: '👕' },
  { key: 'scarf', icon: '🧣' },
  { key: 'comfyShoes', icon: '👟' },
  { key: 'meds', icon: '💊' },
  { key: 'adaptor', icon: '🔌' },
  { key: 'sunscreen', icon: '🕶️' },
  { key: 'reusable', icon: '💧' },
  { key: 'cash', icon: '💰' },
]

const CULTURAL_TIPS = [
  { key: 'greeting', icon: '🙏' },
  { key: 'shoes', icon: '👞' },
  { key: 'dress', icon: '👘' },
  { key: 'photos', icon: '📸' },
  { key: 'eating', icon: '🍽️' },
  { key: 'bargaining', icon: '💰' },
]

const DISHES = [
  { key: 'butterChicken', icon: '🍛' },
  { key: 'biryani', icon: '🍚' },
  { key: 'dosa', icon: '🥞' },
  { key: 'chaat', icon: '🥨' },
  { key: 'lassi', icon: '🥤' },
]

const SAFETY_TIPS = [
  'safety1', 'safety2', 'safety3', 'safety4', 'safety5', 'safety6'
]

export default function CulturalGuide() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<'overview' | 'packing' | 'etiquette' | 'food' | 'safety'>('overview')

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: Sun },
    { id: 'packing' as const, label: 'Packing', icon: Luggage },
    { id: 'etiquette' as const, label: 'Culture', icon: Users },
    { id: 'food' as const, label: 'Food', icon: UtensilsCrossed },
    { id: 'safety' as const, label: 'Safety', icon: Shield },
  ]

  return (
    <section className="min-h-full py-16 sm:py-20 px-4 sm:px-6 bg-gradient-to-br from-accent/5 via-background to-primary/5 transition-colors">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 lg:mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            {t('cultural.title')}
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('cultural.subtitle')}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-nowrap sm:flex-wrap justify-start sm:justify-center gap-1.5 sm:gap-2 mb-8 sm:mb-10 overflow-x-auto pb-1 sm:pb-0 -mx-4 sm:-mx-0 px-4 sm:px-0 scrollbar-thin">
          {tabs.map(tab => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20 scale-105'
                    : 'bg-card border border-border text-foreground hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? '' : 'text-muted-foreground'}`} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Content Cards */}
        <div className="max-w-5xl mx-auto animate-fade-in">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* When to Visit */}
              <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                    <CloudSun className="w-5 h-5 text-orange-600" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{t('cultural.whenToVisit')}</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed">{t('cultural.whenToVisitDesc')}</p>
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                  <div className="flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400">
                    <MapPin className="w-4 h-4" />
                    October → March
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <ScrollText className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Quick Facts</h3>
                </div>
                <ul className="space-y-3">
                  {[
                    'Population: 1.4B+',
                    'Languages: Hindi, English + 20 official',
                    'Currency: Indian Rupee (₹)',
                    'Time Zone: IST (UTC +5:30)',
                    'Calling Code: +91',
                    'Electricity: 230V, Type C/D/M',
                  ].map((fact, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Packing Tab */}
          {activeTab === 'packing' && (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <Luggage className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{t('cultural.packTitle')}</h3>
                  <p className="text-sm text-muted-foreground">{t('cultural.packSubtitle')}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PACKING_ITEMS.map(item => (
                  <div key={item.key} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors">
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-medium text-foreground">{t(`cultural.${item.key}`)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Etiquette Tab */}
          {activeTab === 'etiquette' && (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Users className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{t('cultural.culturalTips')}</h3>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CULTURAL_TIPS.map(tip => (
                  <div key={tip.key} className="flex items-center gap-3 p-4 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors border border-border/50">
                    <span className="text-2xl">{tip.icon}</span>
                    <span className="text-sm text-foreground">{t(`cultural.${tip.key}`)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Food Tab */}
          {activeTab === 'food' && (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <UtensilsCrossed className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{t('cultural.food')}</h3>
                  <p className="text-sm text-muted-foreground">{t('cultural.mustTry')}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {DISHES.map(dish => (
                  <div key={dish.key} className="p-4 bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/10 dark:to-yellow-900/10 rounded-xl border border-orange-200 dark:border-orange-800/50 hover:shadow-lg transition-all hover:-translate-y-1">
                    <div className="text-3xl mb-2">{dish.icon}</div>
                    <div className="text-sm font-semibold text-foreground">{t(`cultural.${dish.key}`)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Safety Tab */}
          {activeTab === 'safety' && (
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{t('cultural.safety')}</h3>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SAFETY_TIPS.map((tip, i) => (
                  <div key={tip} className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-xl border border-green-200 dark:border-green-800/50">
                    <div className="w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <span className="text-sm text-foreground">{t(`cultural.${tip}`)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 rounded-xl">
                <div className="flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-400 mb-1">
                  <Shield className="w-4 h-4" />
                  Emergency: 112 (India)
                </div>
                <p className="text-xs text-red-600 dark:text-red-300">Police • Ambulance • Fire — All in one number</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
