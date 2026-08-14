import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getSession, isSupabaseConfigured, signIn, signOut, supabase, supabaseConfigError, sendPasswordResetEmail, updateUserPassword, signInWithGoogle } from '../utils/supabase'
import { ensureDefaultAdmin } from '../services/authApi'

const AuthContext = createContext(null)

const toUser = async (user) => {
  if (!user) return null
  try {
    const { data } = await supabase
      .from('admins')
      .select('role, status')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .maybeSingle()

    if (data) {
      if (data.status !== 'active') {
        return { ...user, role: 'customer', adminStatus: data.status }
      }
      return { ...user, role: data.role || 'admin', adminStatus: 'active' }
    }
  } catch (err) {
    console.warn('[toUser Warning]', err.message)
  }

  const metadataRole = user.app_metadata?.role || user.user_metadata?.role
  if (metadataRole === 'super_admin' || metadataRole === 'admin') {
    return { ...user, role: metadataRole, adminStatus: 'active' }
  }
  return { ...user, role: metadataRole || 'customer', adminStatus: 'none' }
}

const isAdminUser = (user) => {
  if (!user) return false
  if (user.adminStatus && user.adminStatus !== 'active') return false
  const r = user.role || user.app_metadata?.role || user.user_metadata?.role
  return r === 'super_admin' || r === 'admin'
}

const isSuperAdminUser = (user) => {
  if (!user) return false
  if (user.adminStatus && user.adminStatus !== 'active') return false
  const r = user.role || user.app_metadata?.role || user.user_metadata?.role
  return r === 'super_admin'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) { setLoading(false); return undefined }
    let mounted = true
    getSession().then(async ({ data, error }) => { if (error) console.error(error); const nextUser = await toUser(data.session?.user); if (mounted) { setUser(nextUser); setLoading(false) } }).catch((error) => { console.error(error); if (mounted) setLoading(false) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => { const nextUser = await toUser(session?.user); if (mounted) { setUser(nextUser); setLoading(false) } })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    isAdmin: isAdminUser(user),
    isSuperAdmin: isSuperAdminUser(user),
    role: user?.role || 'customer',
    isConfigured: isSupabaseConfigured(),
    configError: supabaseConfigError,
    login: async (email, password, requireAdmin = false) => {
      await ensureDefaultAdmin()
      let data; let error
      try {
        ({ data, error } = await signIn(email.trim().toLowerCase(), password))
      } catch (networkError) {
        throw new Error('Network error. Please check your connection and try again.')
      }
      if (error) {
        if (error.code === 'email_not_confirmed' || /email.*confirm/i.test(error.message || '')) throw new Error('Email not confirmed. Please confirm your email before signing in.')
        if (error.code === 'user_not_found') throw new Error('User not found.')
        if (/invalid login credentials|invalid password/i.test(error.message || '')) throw new Error('Invalid email or password.')
        throw new Error(error.message || 'Unable to sign in.')
      }
      if (!data.user?.email_confirmed_at) { await signOut(); throw new Error('Please confirm your email.') }
      const resolvedUser = await toUser(data.user)
      if (requireAdmin) {
        if (resolvedUser?.adminStatus === 'disabled' || resolvedUser?.adminStatus === 'revoked') {
          await signOut()
          throw new Error('Your admin account is disabled. Please contact the super administrator.')
        }
        if (!isAdminUser(resolvedUser)) {
          await signOut()
          throw new Error("You don't have permission to access the Admin Portal.")
        }
      }
      if (isAdminUser(resolvedUser)) {
        try {
          await supabase.from('admins').update({ updated_at: new Date().toISOString() }).eq('user_id', data.user.id)
        } catch {}
      }
      setUser(resolvedUser)
      return data.user
    },
    logout: async () => { const { error } = await signOut(); if (error) throw error; setUser(null) },
    requestPasswordReset: async (email) => { const { error } = await sendPasswordResetEmail(email); if (error) throw error },
    resetPassword: async (password) => { const { error } = await updateUserPassword(password); if (error) throw error },
    loginWithGoogle: async () => { const { data, error } = await signInWithGoogle(); if (error) throw error; return data },
  }), [loading, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within AuthProvider'); return context }
