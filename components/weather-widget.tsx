'use client'

import { Cloud, Sun, Droplets, Wind } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

interface WeatherWidgetProps {
  destination: string
  temperature: number
  condition: string
  bestTimeStart: string
  bestTimeEnd: string
}

export default function WeatherWidget({
  destination = 'Agra',
  temperature = 28,
  condition = 'Sunny',
  bestTimeStart = 'October',
  bestTimeEnd = 'March',
}: WeatherWidgetProps) {
  const { t } = useTranslation()

  return (
    <div className="bg-gradient-to-br from-accent/5 to-primary/5 border border-border rounded-2xl p-6 space-y-6">
      {/* Current Weather */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{t('weather.liveWeather')}</h3>
        
        <div className="flex items-center justify-between bg-card/50 rounded-xl p-4 backdrop-blur-sm border border-border/50">
          <div className="space-y-1">
            <div className="text-lg font-bold text-foreground">{destination}</div>
            <div className="flex items-center gap-2 text-primary font-semibold">
              {condition === 'Sunny' ? (
                <Sun className="w-5 h-5 animate-pulse" />
              ) : (
                <Cloud className="w-5 h-5 animate-pulse" />
              )}
              {temperature}°C • {condition}
            </div>
          </div>
          <div className="text-4xl font-bold text-primary/40">{temperature}°</div>
        </div>

        {/* Weather Details */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card/30 rounded-lg p-3 border border-border/30">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Droplets className="w-4 h-4" />
              <span>{t('weather.humidity')}</span>
            </div>
            <div className="font-semibold text-foreground">65%</div>
          </div>
          <div className="bg-card/30 rounded-lg p-3 border border-border/30">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Wind className="w-4 h-4" />
              <span>{t('weather.windSpeed')}</span>
            </div>
            <div className="font-semibold text-foreground">12 km/h</div>
          </div>
        </div>
      </div>

      {/* Best Time to Visit */}
      <div className="space-y-3 border-t border-border pt-6">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{t('weather.bestTimeToVisit')}</h3>
        
        <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary"></div>
            <span className="font-semibold text-foreground">
              {bestTimeStart} to {bestTimeEnd}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('weather.pleasantWeather')}
          </p>
        </div>

        {/* Recommendation */}
        <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 text-sm text-accent">
          <span className="font-semibold">{t('weather.proTip')}</span> {t('weather.proTipText')}
        </div>
      </div>
    </div>
  )
}
