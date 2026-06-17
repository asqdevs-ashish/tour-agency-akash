import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { TourProvider } from '@/lib/tour-store'
import { BookingProvider } from '@/lib/booking-store'
import { UserProvider } from '@/lib/user-store'
import { WishlistProvider } from '@/lib/wishlist-store'
import { ReviewProvider } from '@/lib/review-store'
import { CompareProvider } from '@/lib/compare-store'
import { ReferralProvider } from '@/lib/referral-store'
import AuthProvider from '@/components/auth-provider'
import { I18nProvider } from '@/lib/i18n-context'
import PageTransitionWrapper from '@/components/page-transition-wrapper'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'India Tours - Premium Travel Experiences',
  description: 'Discover the magic of India with premium, curated travel experiences for international tourists',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} scroll-smooth`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-white dark:bg-[#0a0a0e] overflow-x-hidden" suppressHydrationWarning>
        <ThemeProvider>
          <I18nProvider>
            <AuthProvider>
              <WishlistProvider>
                <ReviewProvider>
                  <CompareProvider>
                    <ReferralProvider>
                      <UserProvider>
                        <TourProvider>
                          <BookingProvider>
                            <PageTransitionWrapper>
                              {children}
                            </PageTransitionWrapper>
                          </BookingProvider>
                        </TourProvider>
                      </UserProvider>
                    </ReferralProvider>
                  </CompareProvider>
                </ReviewProvider>
              </WishlistProvider>
            </AuthProvider>
          </I18nProvider>
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </ThemeProvider>
      </body>
    </html>
  )
}
