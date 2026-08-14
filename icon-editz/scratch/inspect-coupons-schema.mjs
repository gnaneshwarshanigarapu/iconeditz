import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function inspectCoupons() {
  const { data, error } = await supabaseAdmin.from('coupons').select('*').limit(1)
  console.log('--- COUPONS SCHEMA ---')
  if (error) {
    console.error('Error fetching coupons:', error)
  } else {
    console.log('Coupons columns:', data && data.length > 0 ? Object.keys(data[0]) : 'Empty table, querying columns...')
  }

  // Query table columns directly from information_schema
  const { data: cols } = await supabaseAdmin.rpc('get_table_columns', { table_name: 'coupons' }).catch(() => ({ data: null }))
  console.log('Coupons info schema:', cols)
}

inspectCoupons().catch(console.error)
