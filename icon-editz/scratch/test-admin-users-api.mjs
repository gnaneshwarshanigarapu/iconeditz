import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function testAdminUsersApi() {
  console.log('=== TESTING ADMIN USERS API LOGIC ===')

  // 1. Fetch admins table rows
  const { data: adminRows, error: fetchErr } = await supabaseAdmin
    .from('admins')
    .select('*')
    .is('deleted_at', null)

  console.log(`Fetched ${adminRows?.length || 0} admins from public.admins:`)
  for (const a of adminRows || []) {
    console.log(`- ID: ${a.id} | User ID: ${a.user_id} | Role: ${a.role} | Status: ${a.status}`)
  }

  // 2. Fetch Auth users
  const { data: { users = [] } } = await supabaseAdmin.auth.admin.listUsers()
  console.log(`\nFetched ${users.length} auth users:`)
  for (const u of users) {
    console.log(`- User ID: ${u.id} | Email: ${u.email} | Last Sign In: ${u.last_sign_in_at}`)
  }
}

testAdminUsersApi().catch(console.error)
