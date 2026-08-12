import React, { useEffect, useState } from 'react'
import {
  FiUser,
  FiLock,
  FiShield,
  FiCheckCircle,
  FiAlertTriangle,
  FiKey,
  FiLogOut,
  FiMail,
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { getSession } from '../../utils/supabase'

export default function AdminProfilePage() {
  const { user, logout, isAdmin } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const token = (await getSession())?.data?.session?.access_token
        const res = await fetch('/api/admin-users?action=profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const json = await res.json()
        if (json.success) {
          setProfile(json.data)
        }
      } catch (err) {
        console.error('[Fetch Profile Error]', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordNotice('')
    setPasswordError('')

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.')
      return
    }

    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long.')
      return
    }

    setIsSubmittingPassword(true)
    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch('/api/admin-users?action=change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ new_password: newPassword }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update password.')
      }

      setPasswordNotice('✅ Your password has been changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPasswordError(`🔴 ${err.message}`)
    } finally {
      setIsSubmittingPassword(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-[#120c24] via-[#170e30] to-[#0f0a1f] p-6 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-purple text-xl font-extrabold text-white shadow-glow-purple border border-white/20 shrink-0">
            {user?.email?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/30">
                {profile?.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMINISTRATOR'}
              </span>
              <span className="text-xs text-text-muted">Active Session</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">{user?.email || 'admin@iconeditz.com'}</h2>
          </div>
        </div>

        <button
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-500/20 transition-all"
        >
          <FiLogOut /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Account Metadata Card */}
        <div className="rounded-2xl border border-white/10 bg-[#120c24]/80 p-6 shadow-xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <FiShield className="text-primary" /> Security & Account Credentials
          </h3>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">Authenticated Email</p>
              <p className="font-mono text-white text-xs font-bold flex items-center gap-1.5">
                <FiMail className="text-primary" /> {user?.email}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">Administrator Role</p>
              <p className="text-white text-xs font-bold flex items-center gap-1.5">
                <FiShield className="text-primary" /> {profile?.role === 'super_admin' ? 'Super Administrator' : 'Administrator'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">Account Status</p>
              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                <FiCheckCircle /> Active & Authorized
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">Tanglish Caption Privileges</p>
              <p className="text-primary font-bold">Unlimited Free Generation (₹0)</p>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="rounded-2xl border border-white/10 bg-[#120c24]/80 p-6 shadow-xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <FiKey className="text-primary" /> Change Admin Password
          </h3>

          {passwordError && (
            <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 font-semibold">
              {passwordError}
            </div>
          )}

          {passwordNotice && (
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 font-semibold">
              {passwordNotice}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-text-muted mb-1 font-semibold">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-primary/50"
              />
            </div>

            <div>
              <label className="block text-text-muted mb-1 font-semibold">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-primary/50"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmittingPassword}
                className="w-full py-3 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/25 hover:bg-primary-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <FiLock /> {isSubmittingPassword ? 'Updating Password...' : 'Update Admin Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
