'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'

export interface CustomerAccount {
  id: string
  name: string
  email: string
  password: string
  phone: string
  createdAt: string
  lastLogin: string
}

export interface ProfileUpdate {
  name?: string
  phone?: string
}

interface UserContextType {
  user: CustomerAccount | null
  customers: CustomerAccount[]
  loginUser: (email: string, password: string) => { success: true; user: CustomerAccount } | { success: false; error: string }
  registerUser: (data: Omit<CustomerAccount, 'id' | 'createdAt' | 'lastLogin'>) => { success: true; user: CustomerAccount } | { success: false; error: string }
  updateProfile: (data: ProfileUpdate) => { success: true; user: CustomerAccount } | { success: false; error: string }
  deleteAccount: () => { success: true } | { success: false; error: string }
  resetPassword: (email: string, newPassword: string) => { success: true } | { success: false; error: string }
  logoutUser: () => void
  isLoggedIn: boolean
  getUser: (email: string) => CustomerAccount | undefined
}

const CUSTOMERS_KEY = 'travel_customers'
const LOGGED_IN_KEY = 'travel_logged_in_user'

const UserContext = createContext<UserContextType | undefined>(undefined)

function loadCustomers(): CustomerAccount[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(CUSTOMERS_KEY) || '[]')
  } catch { return [] }
}

function saveCustomers(customers: CustomerAccount[]) {
  try { localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers)) } catch {}
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<CustomerAccount[]>([])
  const [user, setUser] = useState<CustomerAccount | null>(null)
  const [initialized, setInitialized] = useState(false)

  // Load on mount
  useEffect(() => {
    const loaded = loadCustomers()
    setCustomers(loaded)
    setInitialized(true)

    // Check if user was logged in
    try {
      const saved = localStorage.getItem(LOGGED_IN_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        const found = loaded.find(c => c.email === parsed.email)
        if (found) setUser(found)
      }
    } catch {}
  }, [])

  // Save customers to localStorage on change
  useEffect(() => {
    if (initialized) saveCustomers(customers)
  }, [customers, initialized])

  const loginUser = useCallback((email: string, password: string): { success: true; user: CustomerAccount } | { success: false; error: string } => {
    const normalizedEmail = email.toLowerCase().trim()
    const found = customers.find(c => c.email === normalizedEmail)

    if (!found) {
      return { success: false, error: 'No account found with this email.' }
    }

    if (found.password !== password) {
      return { success: false, error: 'Incorrect password.' }
    }

    const updatedUser = { ...found, lastLogin: new Date().toISOString() }
    setCustomers(prev => prev.map(c => c.email === normalizedEmail ? updatedUser : c))
    setUser(updatedUser)
    try { localStorage.setItem(LOGGED_IN_KEY, JSON.stringify({ email: normalizedEmail })) } catch {}

    return { success: true, user: updatedUser }
  }, [customers])

  const registerUser = useCallback((data: Omit<CustomerAccount, 'id' | 'createdAt' | 'lastLogin'>): { success: true; user: CustomerAccount } | { success: false; error: string } => {
    const normalizedEmail = data.email.toLowerCase().trim()

    // Check if email already exists
    if (customers.some(c => c.email === normalizedEmail)) {
      return { success: false, error: 'An account with this email already exists.' }
    }

    // Validate password length
    if (data.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' }
    }

    const newUser: CustomerAccount = {
      id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: data.name,
      email: normalizedEmail,
      password: data.password,
      phone: data.phone,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    }

    setCustomers(prev => [...prev, newUser])
    setUser(newUser)
    try { localStorage.setItem(LOGGED_IN_KEY, JSON.stringify({ email: normalizedEmail })) } catch {}

    return { success: true, user: newUser }
  }, [customers])

  const resetPassword = useCallback((email: string, newPassword: string): { success: true } | { success: false; error: string } => {
    const normalizedEmail = email.toLowerCase().trim()
    const found = customers.find(c => c.email === normalizedEmail)

    if (!found) {
      return { success: false, error: 'No account found with this email.' }
    }

    if (newPassword.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' }
    }

    const updatedUser = { ...found, password: newPassword }
    setCustomers(prev => prev.map(c => c.email === normalizedEmail ? updatedUser : c))

    return { success: true }
  }, [customers])

  const updateProfile = useCallback((data: ProfileUpdate): { success: true; user: CustomerAccount } | { success: false; error: string } => {
    if (!user) return { success: false, error: 'Not logged in.' }

    const normalizedEmail = user.email
    const updatedUser = {
      ...user,
      ...(data.name !== undefined ? { name: data.name.trim() || user.name } : {}),
      ...(data.phone !== undefined ? { phone: data.phone.trim() } : {}),
    }

    setCustomers(prev => prev.map(c => c.email === normalizedEmail ? updatedUser : c))
    setUser(updatedUser)
    return { success: true, user: updatedUser }
  }, [user])

  const deleteAccount = useCallback((): { success: true } | { success: false; error: string } => {
    if (!user) return { success: false, error: 'Not logged in.' }

    setCustomers(prev => prev.filter(c => c.email !== user.email))
    setUser(null)
    try {
      localStorage.removeItem(LOGGED_IN_KEY)
      // Also clear user-specific cached data
      const comboKey = `combo_bookings_${user.email}`
      localStorage.removeItem(comboKey)
    } catch {}
    return { success: true }
  }, [user])

  const logoutUser = useCallback(() => {
    setUser(null)
    try { localStorage.removeItem(LOGGED_IN_KEY) } catch {}
  }, [])

  const getUser = useCallback((email: string) => {
    return customers.find(c => c.email === email.toLowerCase().trim())
  }, [customers])

  return (
    <UserContext.Provider value={{
      user,
      customers,
      loginUser,
      registerUser,
      updateProfile,
      deleteAccount,
      resetPassword,
      logoutUser,
      isLoggedIn: !!user,
      getUser,
    }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) {
    return {
      user: null,
      customers: [],
      loginUser: () => ({ success: false, error: 'Not initialized' } as const),
      registerUser: () => ({ success: false, error: 'Not initialized' } as const),
      updateProfile: () => ({ success: false, error: 'Not initialized' } as const),
      deleteAccount: () => ({ success: false, error: 'Not initialized' } as const),
      resetPassword: () => ({ success: false, error: 'Not initialized' }),
      logoutUser: () => {},
      isLoggedIn: false,
      getUser: () => undefined,
    }
  }
  return ctx
}
