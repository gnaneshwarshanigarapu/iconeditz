import React, { useEffect, useState } from 'react'
import {
  FiUsers,
  FiUserPlus,
  FiShield,
  FiCheckCircle,
  FiRefreshCw,
  FiAlertTriangle,
  FiEdit,
  FiKey,
  FiUserCheck,
  FiUserX,
  FiTrash2,
  FiX,
  FiPlus,
} from 'react-icons/fi'
import { getSession, sendPasswordResetEmail } from '../../utils/supabase'
import { useAuth } from '../../hooks/useAuth'

export default function AdminManagementPage() {
  const { user, isSuperAdmin } = useAuth()
  const [admins, setAdmins] = useState([])
  const [currentActorId, setCurrentActorId] = useState(user?.id || '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editAdmin, setEditAdmin] = useState(null)
  const [deleteAdminTarget, setDeleteAdminTarget] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Add Form State
  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState('admin')
  const [newStatus, setNewStatus] = useState('active')
  const [tempPassword, setTempPassword] = useState('')

  // Edit Form State
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState('admin')
  const [editStatus, setEditStatus] = useState('active')

  const fetchAdmins = async () => {
    setLoading(true)
    setError('')
    try {
      const token = (await getSession())?.data?.session?.access_token
      if (!token) {
        throw new Error('Authentication required to load admin user directory.')
      }

      const res = await fetch('/api/admin-users', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch admin users')
      }
      setAdmins(json.data || [])
      if (json.actor_id) {
        setCurrentActorId(json.actor_id)
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin directory.')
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
          email: newEmail.trim(),
          full_name: newName.trim() || 'Admin User',
          role: newRole,
          status: newStatus,
          temp_password: tempPassword || undefined,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to add admin user.')
      }

      setSuccess(json.message || `Admin account created for ${newEmail}.`)
      setIsAddModalOpen(false)
      setNewEmail('')
      setNewName('')
      setNewRole('admin')
      setNewStatus('active')
      setTempPassword('')
      await fetchAdmins()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenEdit = (adm) => {
    setEditAdmin(adm)
    setEditName(adm.full_name || '')
    setEditRole(adm.role || 'admin')
    setEditStatus((adm.rawStatus || adm.status || 'active').toLowerCase())
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editAdmin) return
    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch('/api/admin-users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          target_user_id: editAdmin.user_id,
          full_name: editName.trim(),
          role: editRole,
          status: editStatus,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update admin account.')
      }

      setSuccess(json.message || 'Admin account updated successfully.')
      setEditAdmin(null)
      await fetchAdmins()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleStatus = async (adm) => {
    setError('')
    setSuccess('')
    const currentRaw = (adm.rawStatus || adm.status || 'active').toLowerCase()
    const nextStatus = currentRaw === 'active' ? 'disabled' : 'active'

    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch('/api/admin-users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          target_user_id: adm.user_id,
          status: nextStatus,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update status.')
      }

      setSuccess(`Admin status updated to ${nextStatus.toUpperCase()} for ${adm.email}.`)
      await fetchAdmins()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteAdmin = async () => {
    if (!deleteAdminTarget) return
    const targetId = deleteAdminTarget.user_id

    // Self-deletion check
    if (targetId === currentActorId || targetId === user?.id) {
      setError('You cannot delete your own active admin account.')
      setDeleteAdminTarget(null)
      return
    }

    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const token = (await getSession())?.data?.session?.access_token
      const res = await fetch(`/api/admin-users?target_user_id=${targetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to delete admin user.')
      }

      setSuccess(json.message || 'Admin deleted successfully.')
      setDeleteAdminTarget(null)
      await fetchAdmins()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetPassword = async (email) => {
    setError('')
    setSuccess('')
    try {
      const { error: resetErr } = await sendPasswordResetEmail(email)
      if (resetErr) throw resetErr
      setSuccess(`Password reset email sent to ${email}.`)
    } catch (err) {
      setError(err.message || 'Failed to dispatch password reset email.')
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Box */}
      <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#8B4DFF]/15 border border-[#8B4DFF]/30 px-3 py-0.5 text-[10px] font-bold text-[#8B4DFF] uppercase tracking-wider mb-2">
            <FiShield size={12} /> {isSuperAdmin ? 'SUPER ADMIN ACCESS' : 'ADMIN MANAGEMENT'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Admin Users</h1>
          <p className="text-xs text-[#707873] mt-1">Manage administrator access, roles, and status securely via Supabase Auth.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchAdmins}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-xs font-bold text-[#FFFFFF] hover:border-[#8B4DFF]/50 transition-all disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all"
            >
              <FiPlus className="text-base" />
              <span>Add Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-xs font-semibold text-[#EF4444]">
          <FiAlertTriangle className="text-base shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4 text-xs font-semibold text-[#22C55E]">
          <FiCheckCircle className="text-base shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Admin Directory Table */}
      <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#292033] bg-[#171021] text-[#B8B2C2] uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3.5 px-4 rounded-l-lg">Admin User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Created</th>
                <th className="py-3.5 px-4">Last Login</th>
                <th className="py-3.5 px-4 text-right rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292033]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#777080]">
                    Loading admin directory...
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#777080]">
                    No admin users found in database.
                  </td>
                </tr>
              ) : (
                admins.map((adm) => {
                  const rawSt = (adm.rawStatus || adm.status || 'active').toLowerCase()
                  const isActive = rawSt === 'active'
                  const isSelf = adm.user_id === currentActorId || adm.user_id === user?.id

                  return (
                    <tr key={adm.id} className="hover:bg-[#171021] transition-colors">
                      <td className="py-4 px-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-[#FFFFFF] text-xs">{adm.full_name || 'Admin'}</p>
                            {isSelf && (
                              <span className="rounded bg-[#8B4DFF]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#8B4DFF]">
                                (YOU)
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#777080] font-mono">{adm.email}</p>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-mono text-[11px] text-[#A6ADA8]">
                        <span className="capitalize">{adm.role || 'admin'}</span>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? 'bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E]'
                              : 'bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]'
                          }`}
                        >
                          {isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-mono text-[11px] text-[#707873]">
                        {adm.created_at
                          ? new Date(adm.created_at).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </td>

                      <td className="py-4 px-4 font-mono text-[11px] text-[#707873]">
                        {adm.last_sign_in_at
                          ? new Date(adm.last_sign_in_at).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(adm)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-all"
                            title="Edit Name, Role or Status"
                          >
                            <FiEdit className="text-[10px]" /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => resetPassword(adm.email)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-all"
                            title="Send Password Reset Link"
                          >
                            <FiKey className="text-[10px]" /> Reset
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleStatus(adm)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                              isActive
                                ? 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B] hover:bg-[#F59E0B]/20'
                                : 'border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20'
                            }`}
                            title={isActive ? 'Disable Admin Account' : 'Activate Admin Account'}
                          >
                            {isActive ? (
                              <>
                                <FiUserX className="text-[10px]" /> Disable
                              </>
                            ) : (
                              <>
                                <FiUserCheck className="text-[10px]" /> Activate
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (isSelf) {
                                setError('You cannot delete your own active admin account.')
                                return
                              }
                              setDeleteAdminTarget(adm)
                            }}
                            disabled={isSelf}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                              isSelf
                                ? 'border-gray-700 bg-gray-800/40 text-gray-500 cursor-not-allowed opacity-50'
                                : 'border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20'
                            }`}
                            title={isSelf ? 'Cannot delete your logged-in account' : 'Delete Admin Account'}
                          >
                            <FiTrash2 className="text-[10px]" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Admin Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#292033] pb-3">
              <h3 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
                <FiUserPlus className="text-[#8B4DFF]" /> Add New Administrator
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#777080] hover:text-[#FFFFFF]"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="admin@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                />
              </div>

              <div>
                <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Role *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full rounded-xl border border-[#292033] bg-[#171021] px-3 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                  >
                    <option value="admin">Administrator</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="editor">Editor</option>
                    <option value="support">Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Status *</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#292033] bg-[#171021] px-3 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                  >
                    <option value="active">Active</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Temporary Password (Optional)</label>
                <input
                  type="password"
                  placeholder="Leave empty for email invite"
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#292033]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#292033] bg-[#171021] text-[#B8B2C2] hover:text-[#FFFFFF] font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] text-white font-bold shadow-md transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Adding...' : 'Add Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Admin Modal */}
      {editAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#292033] pb-3">
              <h3 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
                <FiEdit className="text-[#8B4DFF]" /> Edit Admin Account
              </h3>
              <button
                type="button"
                onClick={() => setEditAdmin(null)}
                className="text-[#777080] hover:text-[#FFFFFF]"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={editAdmin.email}
                  className="w-full rounded-xl border border-[#292033] bg-black/40 px-4 py-2.5 text-[#777080] outline-none"
                />
              </div>

              <div>
                <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Role *</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full rounded-xl border border-[#292033] bg-[#171021] px-3 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                  >
                    <option value="admin">Administrator</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="editor">Editor</option>
                    <option value="support">Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#B8B2C2] mb-1.5 font-semibold">Status *</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#292033] bg-[#171021] px-3 py-2.5 text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                  >
                    <option value="active">Active</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#292033]">
                <button
                  type="button"
                  onClick={() => setEditAdmin(null)}
                  className="px-4 py-2 rounded-xl border border-[#292033] bg-[#171021] text-[#B8B2C2] hover:text-[#FFFFFF] font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] text-white font-bold shadow-md transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Admin Confirmation Modal */}
      {deleteAdminTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#EF4444]/30 bg-[#110D18] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FiAlertTriangle className="text-[#EF4444]" /> Delete Admin Account?
              </h3>
              <button
                type="button"
                onClick={() => setDeleteAdminTarget(null)}
                className="text-[#777080] hover:text-[#FFFFFF]"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#B8B2C2]">
              <p>Are you sure you want to permanently delete this administrator?</p>
              <div className="rounded-xl border border-[#EF4444]/20 bg-[#EF4444]/5 p-3 font-mono space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-text-muted">Email:</span>
                  <span className="text-white font-bold">{deleteAdminTarget.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Name:</span>
                  <span className="text-white">{deleteAdminTarget.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Role:</span>
                  <span className="text-[#8B4DFF] capitalize">{deleteAdminTarget.role}</span>
                </div>
              </div>
              <p className="text-[#EF4444] font-semibold text-[11px]">
                Warning: This action cannot be undone. The admin database record and Supabase Auth user will be permanently removed.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setDeleteAdminTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#292033] bg-[#171021] text-[#B8B2C2] hover:text-[#FFFFFF] font-semibold text-xs"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteAdmin}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-[#EF4444] hover:bg-red-600 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Delete Admin'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
