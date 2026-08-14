import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { authenticate, authorizeSuperAdmin } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'

/**
 * Audit log helper
 */
async function logAdminAction(actorId, action, targetUserId, metadata = {}) {
  try {
    await supabaseAdmin.from('admin_audit_logs').insert({
      actor_user_id: actorId,
      action,
      target_user_id: targetUserId,
      metadata,
    })
  } catch (e) {
    console.error('[Audit Log Error]', e.message)
  }
}

/**
 * GET /api/admin-users — List all admins (Super Admin only)
 * GET /api/admin-users?action=profile — Get current admin profile
 */
async function handleGet(req, res) {
  const action = req.query.action
  if (action === 'profile') {
    const user = await authenticate(req)

    // Look up role in public.admins
    const { data: adminRecord } = await supabaseAdmin
      .from('admins')
      .select('role, status')
      .eq('user_id', user.sub)
      .is('deleted_at', null)
      .maybeSingle()

    let role = adminRecord?.role || user.role

    // If no record exists yet, check if there are any active super_admins in DB
    if (!adminRecord && user.isAdmin) {
      const { count: superCount } = await supabaseAdmin
        .from('admins')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'super_admin')
        .eq('status', 'active')
        .is('deleted_at', null)

      role = (superCount || 0) === 0 ? 'super_admin' : 'admin'
      await supabaseAdmin.from('admins').upsert({
        user_id: user.sub,
        role,
        status: 'active',
      })
    }

    const isSuperAdmin = role === 'super_admin'

    return res.json({
      success: true,
      data: {
        email: user.email,
        role: isSuperAdmin ? 'super_admin' : 'admin',
        status: adminRecord?.status || 'active',
        isSuperAdmin,
      },
    })
  }

  // Admin management list requires Super Admin privileges
  const actor = await authorizeSuperAdmin(req)

  // Fetch admin table entries
  const { data: adminRows = [], error } = await supabaseAdmin
    .from('admins')
    .select('id, user_id, role, status, created_at, updated_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) throw error

  // Fetch users from Auth API to map email & name
  const { data: { users = [] } = {} } = await supabaseAdmin.auth.admin.listUsers()
  const userMap = new Map(users.map((u) => [u.id, u]))

  const adminList = adminRows.map((row) => {
    const authUser = userMap.get(row.user_id)
    return {
      id: row.id,
      user_id: row.user_id,
      email: authUser?.email || 'N/A',
      full_name: authUser?.user_metadata?.full_name || authUser?.email?.split('@')[0] || 'Admin',
      role: row.role || 'admin',
      status: row.status === 'active' ? 'Active' : row.status === 'disabled' ? 'Disabled' : row.status || 'Active',
      rawStatus: row.status || 'active',
      created_at: row.created_at,
      last_sign_in_at: authUser?.last_sign_in_at || row.updated_at || row.created_at,
    }
  })

  // If no admin rows exist yet, seed current actor as Super Admin
  if (adminList.length === 0 && actor.sub) {
    const { data: seeded } = await supabaseAdmin
      .from('admins')
      .upsert({ user_id: actor.sub, role: 'super_admin', status: 'active' })
      .select('*')
      .single()

    if (seeded) {
      adminList.push({
        id: seeded.id,
        user_id: actor.sub,
        email: actor.email,
        full_name: actor.email.split('@')[0],
        role: 'super_admin',
        status: 'Active',
        rawStatus: 'active',
        created_at: seeded.created_at,
        last_sign_in_at: new Date().toISOString(),
      })
    }
  }

  return res.json({
    success: true,
    data: adminList,
    actor_id: actor.sub,
    actor_role: actor.role,
  })
}

/**
 * POST /api/admin-users — Create/Invite Admin or Change Password
 */
async function handlePost(req, res) {
  const action = req.query.action || req.body?.action

  // Self-Service: Change Own Password
  if (action === 'change-password') {
    const actor = await authenticate(req)
    const { new_password } = req.body || {}
    if (!new_password || new_password.length < 6) {
      throw Object.assign(new Error('New password must be at least 6 characters long.'), { status: 400 })
    }

    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(actor.sub, {
      password: new_password,
    })

    if (updateErr) throw updateErr

    await logAdminAction(actor.sub, 'PASSWORD_CHANGED', actor.sub)

    return res.json({
      success: true,
      message: 'Your password has been changed successfully.',
    })
  }

  // Admin Account Creation — Super Admin privilege required
  const actor = await authorizeSuperAdmin(req)
  const { email, full_name, role = 'admin', temp_password, status = 'active' } = req.body || {}

  if (!email || !email.includes('@')) {
    throw Object.assign(new Error('A valid email address is required.'), { status: 400 })
  }

  const allowedRoles = ['admin', 'editor', 'support', 'super_admin']
  let targetRole = allowedRoles.includes(role) ? role : 'admin'

  // Check if Auth user exists
  const { data: { users = [] } } = await supabaseAdmin.auth.admin.listUsers()
  let targetUser = users.find((u) => u.email?.toLowerCase() === email.toLowerCase())

  if (!targetUser) {
    const createPayload = {
      email,
      email_confirm: true,
      user_metadata: { full_name, role: targetRole },
    }
    if (temp_password && temp_password.length >= 6) {
      createPayload.password = temp_password
    }

    if (temp_password) {
      const { data: createData, error: createErr } = await supabaseAdmin.auth.admin.createUser(createPayload)
      if (createErr) throw createErr
      targetUser = createData.user
    } else {
      // Invite new user via email or create direct user
      const { data: createData, error: createErr } = await supabaseAdmin.auth.admin.createUser(createPayload)
      if (createErr) throw createErr
      targetUser = createData.user
    }
  }

  const targetStatus = status.toLowerCase() === 'disabled' ? 'disabled' : 'active'

  // Create or update record in public.admins
  const { data: adminRecord, error: adminErr } = await supabaseAdmin
    .from('admins')
    .upsert({
      user_id: targetUser.id,
      role: targetRole,
      status: targetStatus,
      created_by: actor.sub,
      updated_at: new Date().toISOString(),
      deleted_at: null,
    })
    .select('*')
    .single()

  if (adminErr) throw adminErr

  await logAdminAction(actor.sub, 'ADMIN_CREATED', targetUser.id, { role: targetRole, email })

  return res.json({
    success: true,
    message: `Admin access granted for ${email}.`,
    data: {
      id: adminRecord.id,
      user_id: targetUser.id,
      email,
      full_name,
      role: targetRole,
      status: targetStatus === 'active' ? 'Active' : 'Disabled',
      created_at: adminRecord.created_at,
    },
  })
}

/**
 * PATCH /api/admin-users — Update Admin Role, Status, or Name
 */
async function handlePatch(req, res) {
  const actor = await authorizeSuperAdmin(req)
  const { target_user_id, id, role, status, full_name } = req.body || {}

  const resolvedUserId = target_user_id || id
  if (!resolvedUserId) {
    throw Object.assign(new Error('target_user_id or id is required.'), { status: 400 })
  }

  // Fetch current target record by user_id or id
  const { data: currentAdmin } = await supabaseAdmin
    .from('admins')
    .select('*')
    .or(`user_id.eq.${resolvedUserId},id.eq.${resolvedUserId}`)
    .is('deleted_at', null)
    .single()

  if (!currentAdmin) {
    throw Object.assign(new Error('Target admin record not found.'), { status: 404 })
  }

  const actualUserId = currentAdmin.user_id

  // LAST SUPER_ADMIN PROTECTION CHECK
  const normStatus = status ? status.toLowerCase() : currentAdmin.status
  const isDemotingOrDisablingSuperAdmin =
    currentAdmin.role === 'super_admin' &&
    ((role && role !== 'super_admin') || (normStatus && normStatus !== 'active'))

  if (isDemotingOrDisablingSuperAdmin) {
    const { count: superAdminCount } = await supabaseAdmin
      .from('admins')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'super_admin')
      .eq('status', 'active')
      .is('deleted_at', null)

    if ((superAdminCount || 0) <= 1) {
      throw Object.assign(
        new Error('At least one active Super Admin is required. Cannot disable, revoke, or demote the last Super Admin.'),
        { status: 400 }
      )
    }
  }

  const updates = { updated_at: new Date().toISOString() }
  if (role) {
    const allowedRoles = ['admin', 'editor', 'support', 'super_admin']
    const desiredRole = allowedRoles.includes(role) ? role : 'admin'
    updates.role = desiredRole
  }
  if (status) {
    updates.status = status.toLowerCase() === 'disabled' ? 'disabled' : status.toLowerCase() === 'active' ? 'active' : status
  }

  const { data: updated, error } = await supabaseAdmin
    .from('admins')
    .update(updates)
    .eq('id', currentAdmin.id)
    .select('*')
    .single()

  if (error) throw error

  // If full_name provided, update user_metadata in Auth
  if (full_name) {
    try {
      await supabaseAdmin.auth.admin.updateUserById(actualUserId, {
        user_metadata: { full_name },
      })
    } catch (e) {
      console.warn('[PATCH /api/admin-users] Error updating auth user_metadata:', e.message)
    }
  }

  await logAdminAction(actor.sub, 'ADMIN_UPDATED', actualUserId, { updates })

  return res.json({
    success: true,
    message: 'Admin account updated successfully.',
    data: updated,
  })
}

/**
 * DELETE /api/admin-users — Delete Admin User (Super Admin only)
 */
async function handleDelete(req, res) {
  const actor = await authorizeSuperAdmin(req)
  const target_user_id = req.query.target_user_id || req.query.id || req.body?.target_user_id || req.body?.id

  if (!target_user_id) {
    throw Object.assign(new Error('Target admin ID (target_user_id) is required.'), { status: 400 })
  }

  // PREVENT SELF-DELETION
  if (target_user_id === actor.sub) {
    throw Object.assign(new Error('You cannot delete your own active admin account.'), { status: 409 })
  }

  // Find admin record in public.admins
  const { data: targetAdmin } = await supabaseAdmin
    .from('admins')
    .select('*')
    .or(`user_id.eq.${target_user_id},id.eq.${target_user_id}`)
    .is('deleted_at', null)
    .maybeSingle()

  if (!targetAdmin) {
    throw Object.assign(new Error('Admin record not found.'), { status: 404 })
  }

  const resolvedUserId = targetAdmin.user_id

  // PREVENT SELF-DELETION AGAIN (if targetAdmin.user_id matches actor.sub)
  if (resolvedUserId === actor.sub) {
    throw Object.assign(new Error('You cannot delete your own active admin account.'), { status: 409 })
  }

  // PREVENT DELETING LAST SUPER ADMIN
  if (targetAdmin.role === 'super_admin') {
    const { count: superAdminCount } = await supabaseAdmin
      .from('admins')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'super_admin')
      .eq('status', 'active')
      .is('deleted_at', null)

    if ((superAdminCount || 0) <= 1) {
      throw Object.assign(new Error('Cannot delete the last remaining active Super Admin.'), { status: 400 })
    }
  }

  // 1. Delete record in public.admins
  const { error: deleteAdminErr } = await supabaseAdmin
    .from('admins')
    .delete()
    .eq('id', targetAdmin.id)

  if (deleteAdminErr) {
    console.error('[DELETE /api/admin-users] Error deleting public.admins record:', deleteAdminErr.message)
    throw Object.assign(new Error(`Failed to delete admin record: ${deleteAdminErr.message}`), { status: 500 })
  }

  // 2. Delete Supabase Auth User via Admin Auth API
  try {
    await supabaseAdmin.auth.admin.deleteUser(resolvedUserId)
  } catch (authErr) {
    console.warn('[DELETE /api/admin-users] Warning deleting Auth user:', authErr.message)
  }

  await logAdminAction(actor.sub, 'ADMIN_DELETED', resolvedUserId, { targetAdminId: targetAdmin.id })

  return res.json({
    success: true,
    message: 'Admin deleted successfully.',
  })
}

export default withApi({
  GET: handleGet,
  POST: handlePost,
  PATCH: handlePatch,
  DELETE: handleDelete,
})
