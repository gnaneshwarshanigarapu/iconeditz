import { supabaseAdmin } from './supabaseAdmin.js'

export const authenticate = async (req) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  console.info(`[CAPTION AUTH] Header present: ${Boolean(token)}, Length: ${token?.length || 0}`)
  if (!token || token === 'undefined' || token === 'null') {
    throw Object.assign(new Error('Authentication required'), { status: 401 })
  }
  
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !user) {
    console.warn('[CAPTION AUTH] getUser failed:', error?.message)
    throw Object.assign(new Error('Invalid or expired Supabase session'), { status: 401 })
  }
  
  // Look up admin record in public.admins
  const { data: adminRecord } = await supabaseAdmin
    .from('admins')
    .select('role, status')
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .maybeSingle()

  let role = 'customer'
  let status = 'active'

  if (adminRecord) {
    status = adminRecord.status || 'active'
    if (status === 'active') {
      role = adminRecord.role || 'admin'
    } else {
      // Disabled or revoked admins do not get admin role privileges
      role = 'customer'
    }
  } else {
    const metadataRole = user.app_metadata?.role || user.user_metadata?.role
    if (metadataRole === 'admin' || metadataRole === 'super_admin') {
      role = metadataRole
    }
  }

  return { 
    sub: user.id, 
    email: user.email, 
    role, 
    status,
    isSuperAdmin: role === 'super_admin',
    isAdmin: role === 'super_admin' || role === 'admin'
  }
}

export const tryAuthenticate = async (req) => {
  try {
    return await authenticate(req)
  } catch {
    return null
  }
}

export const authorizeAdmin = async (req) => {
  const user = await authenticate(req)
  if (!user.isAdmin) {
    throw Object.assign(new Error('Admin authorization required'), { status: 403 })
  }
  return user
}

export const authorizeSuperAdmin = async (req) => {
  const user = await authenticate(req)
  if (!user.isSuperAdmin) {
    throw Object.assign(new Error('Super Admin authorization required'), { status: 403 })
  }
  return user
}
