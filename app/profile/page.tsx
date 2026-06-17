'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  User, Mail, Phone, Calendar, Shield, Edit2, Check, X,
  Trash2, AlertTriangle, LogOut, ArrowLeft, Eye, EyeOff, Key, Save, Settings
} from 'lucide-react'
import { useUser } from '@/lib/user-store'

export default function ProfilePage() {
  const router = useRouter()
  const { user, isLoggedIn, updateProfile, deleteAccount, logoutUser } = useUser()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteText, setDeleteText] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login?tab=customer')
      return
    }
    if (user) {
      setName(user.name)
      setPhone(user.phone || '')
    }
  }, [isLoggedIn, user, router])

  if (!isLoggedIn || !user) return null

  const handleSave = async () => {
    setError('')
    setSuccess('')
    if (!name.trim()) {
      setError('Name cannot be empty.')
      return
    }
    setSaving(true)
    await new Promise(r => setTimeout(r, 300))
    const result = updateProfile({ name: name.trim(), phone: phone.trim() })
    setSaving(false)
    if (result.success) {
      setSuccess('Profile updated successfully!')
      setEditing(false)
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error)
    }
  }

  const handleDelete = () => {
    if (deleteText !== 'DELETE') return
    deleteAccount()
    router.push('/')
  }

  const handleLogout = () => {
    logoutUser()
    router.push('/')
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard" className="p-2 hover:bg-secondary rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">My Profile</h1>
            <p className="text-muted-foreground text-sm">Manage your account details</p>
          </div>
        </div>

        {success && (
          <div className="mb-6 flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="text-sm text-green-700 dark:text-green-400">{success}</p>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-6">
          {/* Cover */}
          <div className="h-24 sm:h-32 bg-gradient-to-r from-orange-500 to-yellow-500 relative">
            <div className="absolute -bottom-10 left-6">
              <div className="w-20 h-20 rounded-full bg-white dark:bg-card border-4 border-white dark:border-card shadow-lg flex items-center justify-center">
                <User className="w-10 h-10 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="pt-14 px-6 pb-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <button
                onClick={() => { setEditing(!editing); if (!editing) { setError(''); setSuccess('') } }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  editing
                    ? 'bg-secondary text-muted-foreground hover:text-foreground'
                    : 'bg-orange-600 text-white hover:bg-orange-700'
                }`}
              >
                {editing ? <X className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {/* Details */}
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Full Name</label>
                {editing ? (
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type="text" value={name}
                      onChange={e => { setName(e.target.value); setError(''); setSuccess('') }}
                      className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                  </div>
                ) : (
                  <p className="text-foreground font-medium">{user.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Email</label>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <p className="text-foreground font-medium">{user.email}</p>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Phone</label>
                {editing ? (
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type="tel" value={phone}
                      onChange={e => { setPhone(e.target.value); setError(''); setSuccess('') }}
                      placeholder="+1 (555) 123-4567"
                      className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow" />
                  </div>
                ) : (
                  <p className="text-foreground font-medium">{user.phone || '—'}</p>
                )}
              </div>

              {/* Member Since */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Member Since</label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <p className="text-foreground font-medium">{formatDate(user.createdAt)}</p>
                </div>
              </div>

              {/* Last Login */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase mb-1.5 block">Last Login</label>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  <p className="text-foreground font-medium">{formatDate(user.lastLogin)}</p>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}

              {/* Save Button */}
              {editing && (
                <button onClick={handleSave} disabled={saving}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition-all shadow-lg shadow-orange-600/20">
                  {saving ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Actions Card */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4 mb-6">
          <h3 className="font-semibold text-foreground">Account Actions</h3>

          <Link href="/settings"
            className="flex items-center gap-3 w-full p-3 rounded-xl bg-secondary/50 border border-border hover:bg-secondary transition-all">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Settings className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-left flex-1">
              <div className="text-sm font-semibold text-foreground">Settings</div>
              <div className="text-xs text-muted-foreground">Notification preferences & language</div>
            </div>
          </Link>

          <Link href="/customer/forgot-password"
            className="flex items-center gap-3 w-full p-3 rounded-xl bg-secondary/50 border border-border hover:bg-secondary transition-all">
            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Key className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-left flex-1">
              <div className="text-sm font-semibold text-foreground">Change Password</div>
              <div className="text-xs text-muted-foreground">Reset your account password</div>
            </div>
          </Link>

          <button onClick={handleLogout}
            className="flex items-center gap-3 w-full p-3 rounded-xl bg-secondary/50 border border-border hover:bg-secondary transition-all text-left">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <LogOut className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-foreground">Sign Out</div>
              <div className="text-xs text-muted-foreground">Sign out of your account</div>
            </div>
          </button>
        </div>

        {/* Delete Account */}
        <div className="bg-card border border-red-200 dark:border-red-900/30 rounded-2xl p-6">
          {!showDeleteConfirm ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">Delete Account</div>
                  <div className="text-xs text-muted-foreground">Permanently remove your account and data</div>
                </div>
              </div>
              <button onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 transition-all">
                Delete
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-700 dark:text-red-400">Are you sure?</p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    This will permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">
                  Type <strong className="text-red-600">DELETE</strong> to confirm
                </label>
                <input type="text" value={deleteText}
                  onChange={e => setDeleteText(e.target.value)}
                  placeholder="Type DELETE here"
                  className="w-full px-4 py-2.5 bg-background border border-red-300 dark:border-red-800 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500/30 transition-shadow" />
              </div>

              <div className="flex gap-3">
                <button onClick={() => { setShowDeleteConfirm(false); setDeleteText('') }}
                  className="flex-1 py-2.5 bg-secondary border border-border rounded-xl text-sm font-medium text-foreground hover:bg-secondary/80 transition-all">
                  Cancel
                </button>
                <button onClick={handleDelete} disabled={deleteText !== 'DELETE'}
                  className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
                  Permanently Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
