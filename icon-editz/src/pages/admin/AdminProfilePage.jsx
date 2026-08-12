import React, { useEffect, useState } from 'react'
import {
  FiShield,
  FiCheckCircle,
  FiLock,
  FiLogOut,
  FiMail,
  FiEye,
  FiEyeOff,
  FiZap,
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { supabase, getSession } from '../../utils/supabase'

function PasswordInput({ label, value, onChange, placeholder = '••••••••', required = true, minLength = 6, ariaLabelShow = 'Show password', ariaLabelHide = 'Hide password' }) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div>
      {label && <label className="block text-text-muted mb-1 font-semibold text-xs">{label}</label>}
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 pr-10 text-white text-xs outline-none focus:border-primary/50"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition p-1"
          aria-label={showPassword ? ariaLabelHide : ariaLabelShow}
        >
          {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
        </button>
      </div>
    </div>
  )
}

export default function AdminProfilePage() {
  const { user, logout } = useAuth()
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

    if (!currentPassword) {
      setPasswordError('Please enter your current password.')
      return
    }

    if (!newPassword) {
      setPasswordError('Please enter a new password.')
      return
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setIsSubmittingPassword(true)
    try {
      // 1. Re-authenticate with current password
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      })

      if (verifyErr) {
        throw new Error('Current password verification failed. Please enter your correct current password.')
      }

      // 2. Browser-side Supabase Auth client password update
      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateErr) {
        throw updateErr
      }

      // 3. Record audit log via backend API safely
      try {
        const token = (await getSession())?.data?.session?.access_token
        await fetch('/api/admin-users?action=change-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ new_password: newPassword }),
        })
      } catch (logErr) {
        console.warn('[Audit Rejection Warning]', logErr)
      }

      setPasswordNotice('Your admin password has been changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPasswordError(err.message || 'Unable to update your password. Please try again.')
    } finally {
      setIsSubmittingPassword(false)
    }
  }

  const roleKey = profile?.role || user?.role || 'admin'
  const isSuperAdmin = profile?.isSuperAdmin || roleKey === 'super_admin'

  const getPrivilegesDescription = () => {
    if (isSuperAdmin) return 'SUPER ADMIN — Full administrative access & user management'
    if (roleKey === 'admin') return 'ADMINISTRATOR — Full operational access & content management'
    if (roleKey === 'editor') return 'EDITOR — Content management access'
    if (roleKey === 'support') return 'SUPPORT — Customer & support access'
    return 'ADMINISTRATOR — Administrative access'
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
              <span
                className={`rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                  isSuperAdmin
                    ? 'bg-gradient-purple text-white shadow-glow-purple'
                    : 'bg-primary/20 text-primary border border-primary/30'
                }`}
              >
                {isSuperAdmin ? 'SUPER ADMIN' : roleKey.toUpperCase()}
              </span>
              <span className="text-xs text-text-muted">Authenticated Session</span>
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
        {/* Account Metadata & Privileges Card */}
        <div className="rounded-2xl border border-white/10 bg-[#120c24]/80 p-6 shadow-xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <FiShield className="text-primary" /> Admin Privileges & Account Credentials
          </h3>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">Authenticated Email</p>
              <p className="font-mono text-white text-xs font-bold flex items-center gap-1.5">
                <FiMail className="text-primary" /> {user?.email}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">ADMIN PRIVILEGES</p>
              <p className="font-bold text-white mt-0.5">{getPrivilegesDescription()}</p>
            </div>

            <div className="p-3.5 rounded-xl border border-white/10 bg-white/5 space-y-1">
              <p className="text-[10px] text-text-muted font-bold uppercase">Account Status</p>
              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                <FiCheckCircle /> Active & Authorized
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/10 space-y-1">
              <p className="text-[10px] text-primary font-extrabold uppercase flex items-center gap-1">
                <FiZap /> TANGLISH CAPTION PRIVILEGES
              </p>
              <p className="text-white font-bold text-xs">Unlimited Free Generation (₹0)</p>
              <p className="text-[11px] text-text-muted">Admin account privilege — AI generations do not consume paid credits.</p>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="rounded-2xl border border-white/10 bg-[#120c24]/80 p-6 shadow-xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
            <FiLock className="text-primary" /> Change Admin Password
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
            <PasswordInput
              label="Current Password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              minLength={6}
              ariaLabelShow="Show current password"
              ariaLabelHide="Hide current password"
            />

            <PasswordInput
              label="New Password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              ariaLabelShow="Show new password"
              ariaLabelHide="Hide new password"
            />

            <PasswordInput
              label="Confirm New Password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              ariaLabelShow="Show confirm password"
              ariaLabelHide="Hide confirm password"
            />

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

