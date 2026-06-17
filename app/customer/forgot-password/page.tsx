'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Mail, Key, ArrowLeft, CheckCircle, AlertCircle, Loader,
  Eye, EyeOff, Send, Shield, Lock
} from 'lucide-react'
import { useUser } from '@/lib/user-store'

type Step = 'email' | 'otp' | 'password' | 'success'

export default function CustomerForgotPasswordPage() {
  const router = useRouter()
  const { getUser, resetPassword } = useUser()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpTimer, setOtpTimer] = useState(0)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // OTP countdown
  useEffect(() => {
    if (otpTimer <= 0) return
    const interval = setInterval(() => setOtpTimer(t => t - 1), 1000)
    return () => clearInterval(interval)
  }, [otpTimer])

  const handleSendOTP = async () => {
    setError('')
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    // Check if account exists
    const account = getUser(email.trim())
    if (!account) {
      setError('No account found with this email. Please check your email or create a new account.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setOtpSent(true)
        setOtpTimer(data.expiresIn || 600)
        if (data._devCode) setOtpCode(data._devCode)
        setStep('otp')
      } else {
        setError(data.error || 'Failed to send verification code.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    setError('')
    if (!otpCode.trim() || otpCode.length < 4) {
      setError('Please enter the complete verification code.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: otpCode.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setOtpVerified(true)
        setStep('password')
      } else {
        setError(data.error || 'Invalid code.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    await new Promise(r => setTimeout(r, 300)) // brief delay

    const result = resetPassword(email.trim(), newPassword)
    setLoading(false)

    if (result.success) {
      setStep('success')
    } else {
      setError(result.error)
    }
  }

  // For the resend, we need to track otpError separately
  const [otpError, setOtpError] = useState('')

  const handleSendOTPWrapper = async () => {
    setOtpError('')
    if (!email.trim()) {
      setOtpError('Please enter your email address.')
      return
    }
    const account = getUser(email.trim())
    if (!account) {
      setOtpError('No account found with this email.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setOtpSent(true)
        setOtpTimer(data.expiresIn || 600)
        if (data._devCode) setOtpCode(data._devCode)
      } else {
        setOtpError(data.error || 'Failed to send code.')
      }
    } catch {
      setOtpError('Network error.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-accent/5 via-background to-primary/5 p-3 sm:p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-16 h-16 rounded-full bg-orange-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Forgot Password</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {step === 'email' && 'Enter your email to receive a verification code'}
            {step === 'otp' && 'Enter the verification code sent to your email'}
            {step === 'password' && 'Choose your new password'}
            {step === 'success' && 'Your password has been reset!'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
          {/* Step Indicator */}
          <div className="flex items-center gap-2 mb-6">
            {(['email', 'otp', 'password'] as Step[]).map((s, i) => {
              const stepOrder = ['email', 'otp', 'password']
              const currentIdx = stepOrder.indexOf(step)
              const thisIdx = stepOrder.indexOf(s)
              const isComplete = currentIdx > thisIdx || (step === 'success' && thisIdx <= 2)
              return (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                    s === step ? 'bg-orange-600 text-white ring-2 ring-orange-300 ring-offset-2' :
                    isComplete ? 'bg-green-500 text-white' : 'bg-secondary text-muted-foreground'
                  }`}>
                    {isComplete && s !== step ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                  </div>
                  {i < 2 && (
                    <div className={`flex-1 h-0.5 rounded-full ${isComplete ? 'bg-green-500' : 'bg-border'}`} />
                  )}
                </div>
              )
            })}
          </div>

          {/* Step 1: Email */}
          {step === 'email' && (
            <div className="space-y-4">
              {error && (
                <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="email" value={email}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    placeholder="your@email.com" required
                    className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                </div>
              </div>

              <button onClick={handleSendOTP} disabled={loading || !email.trim()}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-lg shadow-orange-600/20">
                {loading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {loading ? 'Sending...' : 'Send Verification Code'}
              </button>

              <div className="text-center pt-2">
                <Link href="/login" className="text-sm text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
                </Link>
              </div>
            </div>
          )}

          {/* Step 2: OTP */}
          {step === 'otp' && (
            <div className="space-y-4 animate-fade-in">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">We sent a code to</p>
                <p className="text-sm font-semibold text-foreground">{email}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 text-center">
                  Verification Code
                </label>
                <input type="text" value={otpCode}
                  onChange={e => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError('') }}
                  placeholder="000000" maxLength={6}
                  className="w-full text-center text-2xl font-mono tracking-[8px] px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                <p className="text-xs text-center text-muted-foreground mt-2">
                  Code expires in {Math.floor(otpTimer / 60)}:{String(otpTimer % 60).padStart(2, '0')}
                </p>
              </div>

              {(error || otpError) && (
                <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 dark:text-red-400">{error || otpError}</p>
                </div>
              )}

              <button onClick={handleVerifyOTP} disabled={loading || otpCode.length < 4}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-lg shadow-orange-600/20">
                {loading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <Shield className="w-4 h-4" />
                )}
                {loading ? 'Verifying...' : 'Verify Code'}
              </button>

              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <span>Didn&apos;t receive the code?</span>
                <button onClick={handleSendOTPWrapper} disabled={loading || otpTimer > 0}
                  className="text-primary hover:text-primary/80 transition-colors font-medium disabled:text-muted-foreground disabled:cursor-not-allowed">
                  {otpTimer > 0
                    ? `Resend in ${Math.floor(otpTimer / 60)}:${String(otpTimer % 60).padStart(2, '0')}`
                    : 'Resend'}
                </button>
              </div>

              <div className="text-center pt-2">
                <button onClick={() => { setStep('email'); setOtpSent(false); setOtpCode(''); setError(''); setOtpError('') }}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Use a different email
                </button>
              </div>
            </div>
          )}

          {/* Step 3: New Password */}
          {step === 'password' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              {error && (
                <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">New Password</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type={showPassword ? 'text' : 'password'} value={newPassword}
                    onChange={e => { setNewPassword(e.target.value); setError('') }}
                    placeholder="Min. 6 characters" required minLength={6}
                    className="w-full pl-10 pr-12 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Confirm Password</label>
                <input type={showPassword ? 'text' : 'password'} value={confirmPassword}
                  onChange={e => { setConfirmPassword(e.target.value); setError('') }}
                  placeholder="Repeat your new password" required
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
              </div>

              <button type="submit" disabled={loading || !newPassword || !confirmPassword}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-lg shadow-orange-600/20">
                {loading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <Key className="w-4 h-4" />
                )}
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <div className="text-center space-y-6 py-4">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground mb-2">Password Reset!</h2>
                <p className="text-sm text-muted-foreground">Your password has been reset successfully.</p>
              </div>
              <Link href="/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-all shadow-lg">
                Sign In with New Password
              </Link>
            </div>
          )}

          {/* Footer links */}
          {step !== 'success' && (
            <div className="mt-6 pt-6 border-t border-border text-center">
              <p className="text-xs text-muted-foreground mb-2">Remember your password?</p>
              <Link href="/login" className="text-xs text-primary hover:text-primary/80 transition-colors">
                Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
