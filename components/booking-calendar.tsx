'use client'

import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'

interface CalendarProps {
  disabledDates?: Date[]
  onDateSelect?: (date: Date) => void
}

export default function BookingCalendar({ disabledDates = [], onDateSelect }: CalendarProps) {
  const { t } = useTranslation()
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 1))
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()

  const disabledDateSet = useMemo(() => {
    return new Set(
      disabledDates.map(d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime())
    )
  }, [disabledDates])

  const days: (number | null)[] = [
    ...Array.from({ length: firstDayOfMonth }, () => null as null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const handleDateClick = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    setSelectedDate(date)
    onDateSelect?.(date)
  }

  const isDateDisabled = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    return disabledDateSet.has(date.getTime())
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    )
  }

  const isSelected = (day: number) => {
    return (
      selectedDate &&
      day === selectedDate.getDate() &&
      currentDate.getMonth() === selectedDate.getMonth() &&
      currentDate.getFullYear() === selectedDate.getFullYear()
    )
  }

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const monthYear = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  return (
    <div className="w-full max-w-md">
      <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">{monthYear}</h3>
          <div className="flex gap-2">
            <button
              onClick={prevMonth}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3 sm:mb-4">
          {['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map(day => (
            <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {t(`booking.${day}`)}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />
            }

            const disabled = isDateDisabled(day)
            const selected = isSelected(day)
            const today = isToday(day)

            return (
              <button
                key={day}
                onClick={() => !disabled && handleDateClick(day)}
                disabled={disabled}
                className={`aspect-square flex items-center justify-center text-sm font-medium rounded-lg transition-all ${
                  disabled
                    ? 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
                    : selected
                    ? 'bg-primary text-primary-foreground font-semibold ring-2 ring-primary/50'
                    : today
                    ? 'bg-accent text-accent-foreground font-semibold'
                    : 'bg-secondary text-foreground hover:bg-secondary/80 hover:ring-2 hover:ring-primary/30'
                }`}
              >
                {day}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 pt-6 border-t border-border space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-3 h-3 rounded bg-accent" />
            <span>{t('booking.today')}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-3 h-3 rounded bg-primary" />
            <span>{t('booking.selected')}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-3 h-3 rounded bg-muted" />
            <span>{t('booking.unavailable')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
