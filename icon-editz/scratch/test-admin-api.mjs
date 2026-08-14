import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function testAdminDashboardEndpoint() {
  const { default: handler } = await import('../server/api/admin.js')

  const req = {
    method: 'GET',
    query: {},
    headers: { authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` },
    user: { id: 'admin', role: 'admin', isAdmin: true },
  }

  let responseData = null
  const res = {
    setHeader() {},
    status(code) {
      this.statusCode = code
      return this
    },
    json(data) {
      responseData = data
      return this
    },
  }

  try {
    await handler(req, res)
    console.log('--- ADMIN DASHBOARD ENDPOINT SUCCESS ---')
    console.log(JSON.stringify(responseData, null, 2))
  } catch (err) {
    console.error('API Error:', err)
  }
}

testAdminDashboardEndpoint().catch(console.error)
