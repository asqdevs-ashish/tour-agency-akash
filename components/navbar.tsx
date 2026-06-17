'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Globe, Sun, Moon, Menu, X, Gift, User } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useTranslation } from '@/lib/i18n-context'
import { useUser } from '@/lib/user-store'

interface NavbarProps {
  currentView: string
  onViewChange: (view: string) => void
}

export default function Navbar({ currentView, onViewChange }: NavbarProps) {
  const { data: session, status } = useSession()
  const { t, locale, setLocale, language, languages } = useTranslation()
  const { isLoggedIn: isCustomerLoggedIn } = useUser()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    setTheme(savedTheme || (prefersDark ? 'dark' : 'light'))
  }, [])

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light'
      localStorage.setItem('theme', newTheme)
      const html = document.documentElement
      newTheme === 'dark' ? html.classList.add('dark') : html.classList.remove('dark')
      return newTheme
    })
  }

  const filteredLanguages = languages.filter(lang =>
    lang.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.code.toLowerCase().includes(searchQuery.toLowerCase())
  )

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const navItems = [
    { id: 'home', label: t('nav.home') },
    { id: 'explore-tours', label: t('nav.exploreTours') },
    { id: 'build-custom-tour', label: t('nav.buildCustomTour') },
    { id: 'multi-city', label: t('nav.multiCity') },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 dark:bg-[#0f0f12]/95 backdrop-blur-md shadow-md border-b border-gray-200 dark:border-[#1e1e28] z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <button
          onClick={() => { onViewChange('home'); setMobileMenuOpen(false) }}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity flex-shrink-0 group"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <span className="text-white font-bold text-sm sm:text-lg">🇮🇳</span>
          </div>
          <span className="text-base sm:text-xl font-semibold text-gray-900 dark:text-white/90">India Tours</span>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1 flex-1 ml-4 lg:ml-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`px-2 lg:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-xs lg:text-sm whitespace-nowrap ${
                currentView === item.id
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/20'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a1a24]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
          {/* Language Selector */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 bg-gray-100 dark:bg-[#1a1a24] border border-gray-300 dark:border-[#2a2a35] rounded-xl text-xs sm:text-sm font-medium text-gray-900 dark:text-white/90 hover:bg-gray-200 dark:hover:bg-[#252530] transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{language.flag} {language.code.toUpperCase()}</span>
              <span className="sm:hidden">{language.flag}</span>
              <ChevronDown className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-60 sm:w-72 bg-white dark:bg-[#151520] border border-gray-200 dark:border-[#2a2a35] rounded-xl shadow-xl z-50 animate-fade-in">
                <div className="p-3 border-b border-gray-200 dark:border-[#2a2a35]">
                  <input
                    type="text"
                    placeholder="Search languages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#1a1a28] border border-gray-300 dark:border-[#3a3a45] rounded-lg text-sm text-gray-900 dark:text-white/90 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                    autoFocus
                  />
                </div>
                <div className="max-h-64 overflow-y-auto p-1">
                  {filteredLanguages.length > 0 ? (
                    filteredLanguages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLocale(lang.code)
                          setIsDropdownOpen(false)
                          setSearchQuery('')
                        }}
                        className={`w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 rounded-lg transition-all duration-150 ${
                          locale === lang.code
                            ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                            : 'text-gray-900 dark:text-white/80 hover:bg-gray-100 dark:hover:bg-[#1a1a28]'
                        }`}
                      >
                        <span className="text-lg">{lang.flag}</span>
                        <span>{lang.label}</span>
                        {locale === lang.code && <span className="ml-auto text-xs text-orange-500">✓</span>}
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                      No languages found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Link (logged-in customers) */}
          {isCustomerLoggedIn && (
            <Link href="/profile"
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 hover:from-blue-200 hover:to-indigo-200 dark:hover:from-blue-800/40 dark:hover:to-indigo-800/40 transition-all border border-blue-200/50 dark:border-blue-800/30"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Profile</span>
            </Link>
          )}

          {/* My Combos Link */}
          <Link href="/my-combos"
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 text-orange-700 dark:text-orange-300 hover:from-orange-200 hover:to-yellow-200 dark:hover:from-orange-800/40 dark:hover:to-yellow-800/40 transition-all border border-orange-200/50 dark:border-orange-800/30"
          >
            <Gift className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{t('multiCity.myCombos') || 'My Combos'}</span>
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gray-100 dark:bg-[#1a1a24] hover:bg-gray-200 dark:hover:bg-[#252530] transition-all duration-200 flex items-center justify-center text-gray-900 dark:text-white/90 border border-gray-200 dark:border-[#2a2a35] hover:scale-105 active:scale-95"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            <div className="transition-transform duration-500 rotate-0 dark:rotate-180">
              {theme === 'light' ? (
                <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Sun className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </div>
          </button>

          {/* Mobile Combos + Menu */}
          <Link href="/my-combos"
            className="md:hidden flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 text-orange-700 dark:text-orange-300 hover:from-orange-200 hover:to-yellow-200 dark:hover:from-orange-800/40 dark:hover:to-yellow-800/40 transition-all"
          >
            <Gift className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('multiCity.myCombos') || 'My Combos'}</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1a24] transition-colors text-gray-700 dark:text-gray-300"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-[#1e1e28] bg-white dark:bg-[#0f0f12] shadow-lg animate-fade-in">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { onViewChange(item.id); setMobileMenuOpen(false) }}
                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors text-sm ${
                  currentView === item.id
                    ? 'bg-orange-600 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a1a24]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}