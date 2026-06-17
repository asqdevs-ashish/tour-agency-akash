'use client'

export function TourCardSkeleton() {
  return (
    <div className="bg-card border border-border/50 rounded-2xl overflow-hidden animate-pulse">
      {/* Image skeleton */}
      <div className="aspect-[4/3] bg-secondary/50" />
      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        <div className="h-4 bg-secondary/60 rounded-lg w-3/4" />
        <div className="h-3 bg-secondary/40 rounded-lg w-1/2" />
        <div className="flex gap-3">
          <div className="h-3 bg-secondary/40 rounded-lg w-1/4" />
          <div className="h-3 bg-secondary/40 rounded-lg w-1/4" />
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="h-5 bg-secondary/60 rounded-lg w-1/4" />
          <div className="h-3 bg-secondary/40 rounded-lg w-1/4" />
        </div>
      </div>
    </div>
  )
}

export function TourDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 animate-pulse">
      {/* Back button */}
      <div className="h-4 bg-secondary/40 rounded-lg w-24 mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8 lg:space-y-12">
          {/* Hero Image */}
          <div className="aspect-[21/9] sm:aspect-[3/1] bg-secondary/50 rounded-2xl" />

          {/* Quick Info */}
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-card border border-border/50 rounded-xl p-3 sm:p-4 space-y-2">
                <div className="w-8 h-8 bg-secondary/50 rounded-lg" />
                <div className="h-3 bg-secondary/40 rounded-lg w-3/4" />
                <div className="h-4 bg-secondary/60 rounded-lg w-1/2" />
              </div>
            ))}
          </div>

          {/* Text lines */}
          <div className="space-y-3">
            <div className="h-6 bg-secondary/50 rounded-lg w-1/3" />
            <div className="h-3 bg-secondary/30 rounded-lg w-full" />
            <div className="h-3 bg-secondary/30 rounded-lg w-full" />
            <div className="h-3 bg-secondary/30 rounded-lg w-3/4" />
          </div>

          {/* Highlights */}
          <div className="space-y-3">
            <div className="h-6 bg-secondary/50 rounded-lg w-1/4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="p-3 bg-card border border-border/50 rounded-xl flex gap-3">
                  <div className="w-6 h-6 bg-secondary/50 rounded-full flex-shrink-0" />
                  <div className="h-3 bg-secondary/30 rounded-lg flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block">
          <div className="bg-card border border-border/50 rounded-2xl p-6 space-y-4">
            <div className="space-y-2 text-center">
              <div className="h-3 bg-secondary/40 rounded-lg w-1/2 mx-auto" />
              <div className="h-8 bg-secondary/60 rounded-lg w-1/3 mx-auto" />
              <div className="h-3 bg-secondary/30 rounded-lg w-1/2 mx-auto" />
            </div>
            {/* Calendar skeleton */}
            <div className="space-y-2">
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 35 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-secondary/30 rounded-md" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function BookingDialogSkeleton() {
  return (
    <div className="bg-white dark:bg-[#0f0f12] rounded-2xl max-w-lg w-full border border-border/50 overflow-hidden animate-pulse">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border/50 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-5 bg-secondary/50 rounded-lg w-1/3" />
          <div className="w-5 h-5 bg-secondary/30 rounded-lg" />
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex-1 h-2 bg-secondary/30 rounded-full" />
          ))}
        </div>
      </div>
      {/* Body */}
      <div className="px-5 py-6 space-y-4">
        <div className="h-4 bg-secondary/40 rounded-lg w-1/2" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-12 bg-secondary/30 rounded-xl" />
          <div className="h-12 bg-secondary/30 rounded-xl" />
          <div className="h-12 bg-secondary/30 rounded-xl" />
          <div className="h-12 bg-secondary/30 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function WizardSkeleton() {
  return (
    <div className="bg-white/95 dark:bg-[#0f0f12]/95 rounded-3xl max-w-2xl w-full border border-white/10 dark:border-white/5 overflow-hidden animate-pulse">
      {/* Header */}
      <div className="px-6 sm:px-8 py-5 border-b border-border/50 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-6 bg-secondary/50 rounded-lg w-48" />
            <div className="h-3 bg-secondary/30 rounded-lg w-32" />
          </div>
          <div className="w-6 h-6 bg-secondary/30 rounded-lg" />
        </div>
        {/* Step dots */}
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className="w-8 h-8 bg-secondary/40 rounded-full" />
              {i < 5 && <div className="flex-1 h-1 bg-secondary/30 rounded-full" />}
            </div>
          ))}
        </div>
      </div>
      {/* Content */}
      <div className="px-6 sm:px-8 py-6 space-y-6">
        <div className="h-4 bg-secondary/40 rounded-lg w-1/2" />
        <div className="h-16 bg-secondary/30 rounded-2xl" />
        <div className="h-16 bg-secondary/30 rounded-2xl" />
        <div className="h-16 bg-secondary/30 rounded-2xl" />
      </div>
    </div>
  )
}

export function StatsCardSkeleton() {
  return (
    <div className="bg-card border border-border/50 rounded-2xl p-5 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-secondary/50 rounded-xl" />
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-secondary/30 rounded-lg w-1/2" />
          <div className="h-6 bg-secondary/50 rounded-lg w-1/3" />
        </div>
      </div>
    </div>
  )
}

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <div className="flex items-center gap-4 p-4 border-b border-border/50 animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="flex-1 h-4 bg-secondary/30 rounded-lg" />
      ))}
    </div>
  )
}
