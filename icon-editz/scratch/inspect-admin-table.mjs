import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function inspectAdminSchema() {
  console.log('=== INSPECTING ADMIN TABLES IN SUPABASE ===')

  // 1. Try querying 'admins' table
  const { data: adminsData, error: adminsErr } = await supabaseAdmin.from('admins').select('*').limit(5)
  console.log('\n--- public.admins ---')
  if (adminsErr) {
    console.error('Error querying public.admins:', adminsErr.message)
  } else {
    console.log(`Found ${adminsData.length} records in public.admins:`)
    console.log(JSON.stringify(adminsData, null, 2))
  }

  // 2. Try querying 'admin_users' table
  const { data: adminUsersData, error: adminUsersErr } = await supabaseAdmin.from('admin_users').select('*').limit(5)
  console.log('\n--- public.admin_users ---')
  if (adminUsersErr) {
    console.error('Error querying public.admin_users:', adminUsersErr.message)
  } else {
    console.log(`Found ${adminUsersData.length} records in public.admin_users:`)
    console.log(JSON.stringify(adminUsersData, null, 2))
  }

  // 3. Inspect Auth Users
  const { data: { users = [] }, error: usersErr } = await supabaseAdmin.auth.admin.listUsers()
  console.log('\n--- Supabase Auth Users ---')
  if (usersErr) {
    console.error('Error listing auth users:', usersErr.message)
  } else {
    console.log(`Found ${users.length} auth users:`)
    for (const u of users) {
      console.log(`- ID: ${u.id} | Email: ${u.email} | Role: ${u.user_metadata?.role || u.role} | Last Sign In: ${u.last_sign_in_at}`)
    }
  }
}

inspectAdminSchema().catch(console.error)
