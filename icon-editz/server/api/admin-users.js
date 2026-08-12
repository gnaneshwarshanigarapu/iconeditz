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
      role: row.role,
      status: row.status,
      created_at: row.created_at,
      last_sign_in_at: authUser?.last_sign_in_at || row.created_at,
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
        status: 'active',
        created_at: seeded.created_at,
        last_sign_in_at: new Date().toISOString(),
      })
    }
  }

  return res.json({
    success: true,
    data: adminList,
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
  const { email, full_name, role = 'admin', temp_password } = req.body || {}

  if (!email || !email.includes('@')) {
    throw Object.assign(new Error('A valid email address is required.'), { status: 400 })
  }

  // Server role validation: Non-Super-Admin cannot assign super_admin role
  const allowedRoles = ['admin', 'editor', 'support', 'super_admin']
  let targetRole = allowedRoles.includes(role) ? role : 'admin'
  if (targetRole === 'super_admin' && !actor.isSuperAdmin) {
    targetRole = 'admin'
  }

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
      // Invite new user via email
      const { data: inviteData, error: inviteErr } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
        data: { full_name, role: targetRole },
      })

      if (inviteErr) {
        // Fallback: Create user directly if invite disabled
        const { data: createData, error: createErr } = await supabaseAdmin.auth.admin.createUser(createPayload)
        if (createErr) throw createErr
        targetUser = createData.user
      } else {
        targetUser = inviteData.user
      }
    }
  }

  // Create or update record in public.admins
  const { data: adminRecord, error: adminErr } = await supabaseAdmin
    .from('admins')
    .upsert({
      user_id: targetUser.id,
      role: targetRole,
      status: 'active',
      created_by: actor.sub,
      updated_at: new Date().toISOString(),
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
      role: targetRole,
      status: 'active',
    },
  })
}

/**
 * PATCH /api/admin-users — Update Admin Role or Status (Disable, Enable, Revoke)
 */
async function handlePatch(req, res) {
  const actor = await authorizeSuperAdmin(req)
  const { target_user_id, role, status } = req.body || {}

  if (!target_user_id) {
    throw Object.assign(new Error('target_user_id is required.'), { status: 400 })
  }

  // Fetch current target record
  const { data: currentAdmin } = await supabaseAdmin
    .from('admins')
    .select('*')
    .eq('user_id', target_user_id)
    .single()

  if (!currentAdmin) {
    throw Object.assign(new Error('Target admin record not found.'), { status: 404 })
  }

  // LAST SUPER_ADMIN PROTECTION CHECK
  const isDemotingOrDisablingSuperAdmin =
    currentAdmin.role === 'super_admin' &&
    ((role && role !== 'super_admin') || (status && status !== 'active'))

  if (isDemotingOrDisablingSuperAdmin) {
    const { count: superAdminCount } = await supabaseAdmin
      .from('admins')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'super_admin')
      .eq('status', 'active')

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
    if (desiredRole === 'super_admin' && !actor.isSuperAdmin) {
      throw Object.assign(new Error('Only Super Admin can assign the Super Admin role.'), { status: 403 })
    }
    updates.role = desiredRole
  }
  if (status) updates.status = status

  const { data: updated, error } = await supabaseAdmin
    .from('admins')
    .update(updates)
    .eq('user_id', target_user_id)
    .select('*')
    .single()

  if (error) throw error

  let actionType = 'ADMIN_UPDATED'
  if (status === 'disabled') actionType = 'ADMIN_DISABLED'
  if (status === 'revoked') actionType = 'ADMIN_REVOKED'
  if (status === 'active') actionType = 'ADMIN_ENABLED'
  if (role) actionType = 'ADMIN_ROLE_CHANGED'

  await logAdminAction(actor.sub, actionType, target_user_id, { updates })

  return res.json({
    success: true,
    message: 'Admin status updated successfully.',
    data: updated,
  })
}

export default withApi({
  GET: handleGet,
  POST: handlePost,
  PATCH: handlePatch,
})
