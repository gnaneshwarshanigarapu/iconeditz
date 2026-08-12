import React, { useEffect, useState } from 'react'
import {
  FiUsers,
  FiUserPlus,
  FiShield,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiAlertTriangle,
  FiLock,
  FiEye,
  FiEyeOff,
} from 'react-icons/fi'
import { getSession } from '../../utils/supabase'
import { useAuth } from '../../hooks/useAuth'

export default function AdminManagementPage() {
  const { isSuperAdmin } = useAuth()
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState('admin')
  const [tempPassword, setTempPassword] = useState('')
  const [showTempPassword, setShowTempPassword] = useState(false)

  const fetchAdmins = async () => {
    setLoading(true)
    setError('')
    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch('/api/admin-users', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch admin list.')
      }
      setAdmins(json.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdmins()
  }, [])

  const handleAddAdmin = async (e) => {
    e.preventDefault()
    if (!newEmail) return
    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch('/api/admin-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: newEmail,
          full_name: newName,
          role: newRole,
          temp_password: tempPassword || undefined,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to create admin.')
      }

      setSuccess(json.message || 'Admin access granted successfully.')
      setIsAddModalOpen(false)
      setNewEmail('')
      setNewName('')
      setNewRole('admin')
      setTempPassword('')
      fetchAdmins()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusChange = async (targetUserId, status, role = null) => {
    setError('')
    setSuccess('')

    // Check last Super Admin count before initiating demotion/disable
    const activeSuperAdmins = admins.filter((a) => a.role === 'super_admin' && a.status === 'active')
    const targetAdmin = admins.find((a) => a.user_id === targetUserId)

    if (targetAdmin?.role === 'super_admin' && activeSuperAdmins.length <= 1) {
      if ((role && role !== 'super_admin') || (status && status !== 'active')) {
        setError('At least one active Super Admin is required. Cannot disable or demote the last Super Admin.')
        return
      }
    }

    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch('/api/admin-users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          target_user_id: targetUserId,
          status,
          role,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update admin status.')
      }

      setSuccess(json.message || 'Admin status updated.')
      fetchAdmins()
    } catch (err) {
      setError(err.message)
    }
  }

  const getRoleBadgeLabel = (role) => {
    switch (role) {
      case 'super_admin': return 'SUPER ADMIN'
      case 'admin': return 'ADMINISTRATOR'
      case 'editor': return 'EDITOR'
      case 'support': return 'SUPPORT'
      default: return 'ADMIN'
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-[#120c24] via-[#170e30] to-[#0f0a1f] p-6 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-primary/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/30">
              Role-Based Access
            </span>
            <span className="text-xs text-text-muted">Enterprise System Security</span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl flex items-center gap-2">
            <FiShield className="text-primary" /> Administrator Management
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Manage multi-administrator access, roles (Super Admin, Administrator, Editor, Support), and permissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAdmins}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/25 hover:bg-primary-hover hover:scale-[1.02] transition-all"
            >
              <FiUserPlus />
              <span>Add Administrator</span>
            </button>
          )}
        </div>
      </div>

      {/* Notice & Error Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-semibold text-rose-300">
          <FiAlertTriangle className="text-lg shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-300">
          <FiCheckCircle className="text-lg shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Admin Table Card */}
      <div className="rounded-2xl border border-white/10 bg-[#120c24]/80 shadow-2xl backdrop-blur-xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FiUsers className="text-primary" /> Active Administrators ({admins.length})
          </h3>
          <span className="text-[11px] text-text-muted">Passwords are secured strictly inside Supabase Auth</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-text-muted animate-pulse">Loading administrator directory...</div>
        ) : admins.length === 0 ? (
          <div className="p-8 text-center text-xs text-text-muted">No administrators found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-text-muted uppercase text-[10px] font-bold tracking-wider border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-4">Administrator</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Last Activity</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {admins.map((adm) => {
                  const isSuper = adm.role === 'super_admin'
                  const isActive = adm.status === 'active'
                  const isDisabled = adm.status === 'disabled'
                  const isRevoked = adm.status === 'revoked'

                  return (
                    <tr key={adm.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary border border-primary/30 shrink-0">
                            {adm.email?.[0]?.toUpperCase() || 'A'}
                          </div>
                          <div>
                            <p className="font-bold text-white">{adm.full_name}</p>
                            <p className="text-[11px] text-text-muted font-mono">{adm.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            isSuper
                              ? 'bg-gradient-purple text-white shadow-glow-purple'
                              : 'bg-primary/20 text-primary border border-primary/30'
                          }`}
                        >
                          <FiShield size={12} />
                          {getRoleBadgeLabel(adm.role)}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            isActive
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : isDisabled
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {isActive ? <FiCheckCircle /> : <FiXCircle />}
                          {adm.status}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-text-muted font-mono text-[11px]">
                        {new Date(adm.last_sign_in_at || adm.created_at).toLocaleDateString()}
                      </td>

                      <td className="py-4 px-4 text-right">
                        {isSuperAdmin && (
                          <div className="flex items-center justify-end gap-2">
                            {/* Role Select Dropdown */}
                            <select
                              value={adm.role}
                              onChange={(e) => handleStatusChange(adm.user_id, adm.status, e.target.value)}
                              className="px-2 py-1 rounded-lg border border-white/10 bg-[#170e30] text-[11px] font-semibold text-white outline-none"
                            >
                              <option value="admin">Administrator</option>
                              <option value="editor">Editor</option>
                              <option value="support">Support</option>
                              <option value="super_admin">Super Admin</option>
                            </select>

                            {/* Disable / Enable Button */}
                            {isActive ? (
                              <button
                                onClick={() => handleStatusChange(adm.user_id, 'disabled', adm.role)}
                                className="px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20 transition"
                              >
                                Disable
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusChange(adm.user_id, 'active', adm.role)}
                                className="px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                              >
                                Enable
                              </button>
                            )}

                            {/* Revoke Access Button */}
                            {!isRevoked && (
                              <button
                                onClick={() => handleStatusChange(adm.user_id, 'revoked', adm.role)}
                                className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20 transition"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FiUserPlus className="text-primary" /> Add New Administrator
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-text-muted hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block text-text-muted mb-1 font-semibold">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="admin@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-primary/50"
                />
              </div>

              <div>
                <label className="block text-text-muted mb-1 font-semibold">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-white outline-none focus:border-primary/50"
                />
              </div>

              <div>
                <label className="block text-text-muted mb-1 font-semibold">Temporary Password (Optional)</label>
                <div className="relative">
                  <input
                    type={showTempPassword ? 'text' : 'password'}
                    placeholder="Leave blank to send email invite"
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 pr-10 text-white outline-none focus:border-primary/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTempPassword(!showTempPassword)}
                    aria-label={showTempPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition p-1"
                  >
                    {showTempPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-text-muted mb-1 font-semibold">Admin Role *</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3.5 py-2.5 text-white outline-none focus:border-primary/50"
                >
                  <option value="admin">Administrator (Full Operational Access)</option>
                  <option value="editor">Editor (Content Management)</option>
                  <option value="support">Support (Customer Management)</option>
                  {isSuperAdmin && <option value="super_admin">Super Admin (Full Management + Admin Invitations)</option>}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-text-muted hover:text-white hover:bg-white/5 font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/25 hover:bg-primary-hover transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Adding Admin...' : 'Add Administrator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

