'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn, useSession } from 'next-auth/react'
import Link from 'next/link'
import { Eye, EyeOff, LogIn, ShieldAlert, AlertTriangle, HelpCircle, Globe, Mail, CheckCircle, Send, UserPlus, User } from 'lucide-react'
import { useTranslation } from '@/lib/i18n-context'
import { useUser } from '@/lib/user-store'

type AuthMode = 'credentials' | 'otp' | 'customer'

export default function LoginForm() {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status } = useSession()
  const { loginUser, isLoggedIn: isCustomerLoggedIn } = useUser()
  const [authMode, setAuthMode] = useState<AuthMode>('credentials')

  // Credentials state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [errorType, setErrorType] = useState<'invalid' | 'locked' | 'network'>('invalid')
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)

  // OTP state
  const [otpEmail, setOtpEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpTimer, setOtpTimer] = useState(0)
  const [otpError, setOtpError] = useState('')

  // Google loading
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    if (status === 'authenticated') {
      const callbackUrl = searchParams.get('callbackUrl') || '/admin/tours'
      router.push(callbackUrl)
    }
  }, [status, router, searchParams])

  // OTP countdown timer
  useEffect(() => {
    if (otpTimer <= 0) return
    const interval = setInterval(() => setOtpTimer(t => t - 1), 1000)
    return () => clearInterval(interval)
  }, [otpTimer])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      setErrorType('invalid')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      setErrorType('invalid')
      return
    }

    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email: email.trim(),
        password,
        redirect: false,
      })

      if (result?.error) {
        setAttempts(prev => prev + 1)
        const errorMsg = result.error
        if (errorMsg.startsWith('LOCKED:')) {
          setError(errorMsg.slice(7))
          setErrorType('locked')
        } else if (errorMsg.startsWith('INVALID:')) {
          const remaining = parseInt(errorMsg.slice(8), 10)
          const warning = remaining > 0
            ? `${remaining} attempt${remaining > 1 ? 's' : ''} remaining.`
            : 'No attempts remaining.'
          setError(`Invalid email or password. ${warning}`)
          setErrorType('invalid')
        } else {
          setError('An unexpected error occurred. Please try again.')
          setErrorType('network')
        }
      } else {
        const callbackUrl = searchParams.get('callbackUrl') || '/admin/tours'
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      setError('A network error occurred. Please check your connection and try again.')
      setErrorType('network')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true)
    try {
      await signIn('google', { callbackUrl: searchParams.get('callbackUrl') || '/admin/tours' })
    } catch {
      setError('Google sign-in failed. Please try again.')
      setErrorType('network')
      setGoogleLoading(false)
    }
  }

  const handleSendOTP = async () => {
    if (!otpEmail.trim()) {
      setOtpError('Please enter your email address.')
      return
    }
    setOtpLoading(true)
    setOtpError('')
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setOtpSent(true)
        setOtpTimer(data.expiresIn || 600)
        if (data._devCode) {
          setOtpCode(data._devCode)
        }
      } else {
        setOtpError(data.error || 'Failed to send OTP.')
      }
    } catch {
      setOtpError('Network error. Please try again.')
    } finally {
      setOtpLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otpCode.trim() || otpCode.length < 4) {
      setOtpError('Please enter the complete verification code.')
      return
    }
    setOtpLoading(true)
    setOtpError('')
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail.trim(), code: otpCode.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setOtpVerified(true)
      } else {
        setOtpError(data.error || 'Invalid code.')
      }
    } catch {
      setOtpError('Network error. Please try again.')
    } finally {
      setOtpLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // If customer is already logged in, show the logged-in view
  if (isCustomerLoggedIn && authMode === 'customer') {
    return <CustomerLoggedInView />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent/5 via-background to-primary/5 p-3 sm:p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-16 h-16 rounded-full bg-orange-600 flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">🇮🇳</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{t('login.title')}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t('login.subtitle')}</p>
        </div>

        {/* Login Card */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 border-2 border-border rounded-xl font-semibold text-foreground hover:bg-secondary transition-all mb-4 disabled:opacity-50"
          >
            {googleLoading ? (
              <div className="w-5 h-5 border-2 border-border border-t-foreground rounded-full animate-spin" />
            ) : (
              <Globe className="w-5 h-5 text-blue-500" />
            )}
            Sign in with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground font-medium">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Auth Mode Tabs */}
          <div className="flex gap-1 p-1 bg-secondary/50 rounded-xl mb-5">
            <button
              onClick={() => setAuthMode('credentials')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                authMode === 'credentials'
                  ? 'bg-white dark:bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Admin Login
            </button>
            <button
              onClick={() => { setAuthMode('customer'); setError('') }}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                authMode === 'customer'
                  ? 'bg-white dark:bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <User className="w-4 h-4" />
              Customer
            </button>
            <button
              onClick={() => setAuthMode('otp')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                authMode === 'otp'
                  ? 'bg-white dark:bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Mail className="w-4 h-4" />
              Email OTP
            </button>
          </div>

          {/* Credentials Login */}
          {authMode === 'credentials' && (
            <>
              {attempts >= 3 && attempts < 5 && (
                <div className="mb-6 flex items-start gap-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-3">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-yellow-700 dark:text-yellow-400">
                    {5 - attempts} failed attempt{5 - attempts > 1 ? 's' : ''} remaining before temporary lockout.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className={`flex items-start gap-3 rounded-xl p-4 border ${
                    errorType === 'locked'
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      : errorType === 'network'
                      ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                      : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                  }`}>
                    <ShieldAlert className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      errorType === 'locked' ? 'text-red-500' : errorType === 'network' ? 'text-orange-500' : 'text-red-500'
                    }`} />
                    <div>
                      <p className={`text-sm font-medium ${
                        errorType === 'locked' ? 'text-red-700 dark:text-red-400' :
                        errorType === 'network' ? 'text-orange-700 dark:text-orange-400' :
                        'text-red-700 dark:text-red-400'
                      }`}>{error}</p>
                      {errorType === 'locked' && (
                        <a href="/reset-password" className="text-xs text-primary hover:text-primary/80 mt-1 inline-block">
                          Forgot password? Reset it here →
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-sm font-medium text-foreground">{t('login.emailLabel')}</label>
                  <input id="email" type="email" value={email}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    placeholder={t('login.emailPlaceholder')} required autoComplete="email"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow"
                    disabled={loading} />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium text-foreground">{t('login.passwordLabel')}</label>
                    <a href="/reset-password" className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
                      <HelpCircle className="w-3 h-3" />
                      {t('login.forgot')}
                    </a>
                  </div>
                  <div className="relative">
                    <input id="password" type={showPassword ? 'text' : 'password'} value={password}
                      onChange={e => { setPassword(e.target.value); setError('') }}
                      placeholder={t('login.passwordPlaceholder')} required autoComplete="current-password"
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 pr-12 transition-shadow"
                      disabled={loading} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-600/20">
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <LogIn className="w-5 h-5" />
                  )}
                  {loading ? t('login.signingIn') : t('login.signIn')}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-border space-y-4">
                <div className="p-3 bg-muted/50 border border-border rounded-xl">
                  <p className="text-xs text-muted-foreground font-semibold mb-1">{t('login.demoAccess')}</p>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p>{t('login.demoEmail')}</p>
                    <p>{t('login.demoPassword')}</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* OTP Login */}
          {authMode === 'otp' && (
            <div className="space-y-5">
              {otpVerified ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Email Verified!</h3>
                    <p className="text-sm text-muted-foreground mb-4">Your email has been verified successfully. Sign in with your credentials below.</p>
                    <button onClick={() => { setAuthMode('credentials'); setOtpVerified(false); setOtpSent(false); setOtpCode(''); setEmail(otpEmail) }}
                      className="px-6 py-2.5 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all text-sm">
                      Sign In with Credentials
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {!otpSent ? (
                    /* Email Input */
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <input type="email" value={otpEmail}
                            onChange={e => { setOtpEmail(e.target.value); setOtpError('') }}
                            placeholder="your@email.com"
                            className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                        </div>
                      </div>

                      {otpError && (
                        <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                          {otpError}
                        </div>
                      )}

                      <button onClick={handleSendOTP} disabled={otpLoading || !otpEmail.trim()}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-orange-600/20">
                        {otpLoading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Send Verification Code
                      </button>
                    </div>
                  ) : (
                    /* OTP Input */
                    <div className="space-y-4 animate-fade-in">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                          We sent a verification code to
                        </p>
                        <p className="text-sm font-semibold text-foreground">{otpEmail}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5 text-center">
                          Enter Verification Code
                        </label>
                        <input type="text" value={otpCode}
                          onChange={e => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setOtpError('') }}
                          placeholder="000000"
                          maxLength={6}
                          className="w-full text-center text-2xl font-mono tracking-[8px] px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                        <p className="text-xs text-center text-muted-foreground mt-2">
                          Code expires in {Math.floor(otpTimer / 60)}:{String(otpTimer % 60).padStart(2, '0')}
                        </p>
                      </div>

                      {otpError && (
                        <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                          {otpError}
                        </div>
                      )}

                      <button onClick={handleVerifyOTP} disabled={otpLoading || otpCode.length < 4}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-orange-600/20">
                        {otpLoading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        Verify & Sign In
                      </button>

                      <div className="text-center">
                        <button onClick={() => { setOtpSent(false); setOtpCode(''); setOtpError('') }}
                          className="text-sm text-primary hover:text-primary/80 transition-colors">
                          Use a different email
                        </button>
                        <span className="mx-2 text-muted-foreground">·</span>
                        <button onClick={handleSendOTP} disabled={otpLoading || otpTimer > 0}
                          className="text-sm text-primary hover:text-primary/80 transition-colors disabled:text-muted-foreground disabled:cursor-not-allowed">
                          {otpTimer > 0 ? `Resend in ${Math.floor(otpTimer / 60)}:${String(otpTimer % 60).padStart(2, '0')}` : 'Resend code'}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Customer Login */}
          {authMode === 'customer' && (
            <CustomerLoginForm />
          )}

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-border text-center">
            <a href="/" className="text-sm text-primary hover:text-primary/80 transition-colors">
              {t('login.backToHome')}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---- Customer Login Form (standalone sub-component) ----

function CustomerLoginForm() {
  const router = useRouter()
  const { loginUser, isLoggedIn } = useUser()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isLoggedIn) router.push('/dashboard')
  }, [isLoggedIn, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    setLoading(true)
    // Small delay to show loading
    await new Promise(r => setTimeout(r, 500))
    const result = loginUser(email.trim(), password)
    setLoading(false)
    if (!result.success) {
      setError(result.error)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
          <User className="w-7 h-7 text-orange-600" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Customer Sign In</h3>
        <p className="text-xs text-muted-foreground mt-1">Sign in to manage your bookings and wishlist</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
          <input type="email" value={email}
            onChange={e => { setEmail(e.target.value); setError('') }}
            placeholder="your@email.com" required
            className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-medium text-foreground">Password</label>
            <Link href="/customer/forgot-password" className="text-xs text-primary hover:text-primary/80 transition-colors">
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <input type={showPwd ? 'text' : 'password'} value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              placeholder="Enter your password" required
              className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 pr-12 transition-shadow" />
            <button type="button" onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-lg shadow-orange-600/20">
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <LogIn className="w-5 h-5" />
          )}
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="text-center pt-2 border-t border-border">
        <p className="text-xs text-muted-foreground mb-3">Don&apos;t have an account?</p>
        <Link href="/signup"
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary border border-border rounded-xl text-sm font-medium text-foreground hover:bg-secondary/80 transition-all">
          <UserPlus className="w-4 h-4" />
          Create Account
        </Link>
      </div>
    </div>
  )
}

// ---- Customer Logged-In View ----

function CustomerLoggedInView() {
  const router = useRouter()
  const { user, logoutUser } = useUser()

  const handleLogout = () => {
    logoutUser()
    router.refresh()
  }

  if (!user) return null

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent/5 via-background to-primary/5 p-3 sm:p-4">
      <div className="w-full max-w-md text-center">
        <div className="bg-card border border-border rounded-2xl p-8 sm:p-10 shadow-xl">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <User className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-1">Welcome back!</h2>
          <p className="text-muted-foreground mb-1">{user.name}</p>
          <p className="text-xs text-muted-foreground mb-6">{user.email}</p>

          <div className="flex flex-col gap-3">
            <Link href="/dashboard"
              className="w-full py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all">
              Go to Dashboard
            </Link>
            <button onClick={handleLogout}
              className="w-full py-3 bg-secondary border border-border rounded-xl font-medium text-foreground hover:bg-secondary/80 transition-all">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
