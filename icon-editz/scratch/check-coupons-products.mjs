// scratch/check-coupons-products.mjs
import dotenv from 'dotenv'
dotenv.config({ path: '.env' })
dotenv.config({ path: '.env.local' })
dotenv.config({ path: 'icon-editz/.env' })
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('Supabase URL:', supabaseUrl)
console.log('Anon Key Present:', Boolean(supabaseAnonKey))
console.log('Service Key Present:', Boolean(supabaseServiceKey))

const clientAnon = createClient(supabaseUrl, supabaseAnonKey)
const clientAdmin = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey)

async function testQuery() {
  console.log('\n--- Testing Anon Client query with select("id, title, category, price, discountPrice, thumbnail") ---')
  const { data: data1, error: err1 } = await clientAnon
    .from('products')
    .select('id, title, category, price, discountPrice, thumbnail')
    .order('created_at', { ascending: false })
  
  if (err1) {
    console.error('Anon select error:', err1.message)
  } else {
    console.log('Anon select count:', data1?.length)
    if (data1?.length > 0) console.log('First product sample:', data1[0])
  }

  console.log('\n--- Testing Admin Client query with select("*") ---')
  const { data: data2, error: err2 } = await clientAdmin
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (err2) {
    console.error('Admin select error:', err2.message)
  } else {
    console.log('Admin select count:', data2?.length)
    if (data2?.length > 0) {
      console.log('First product columns:', Object.keys(data2[0]))
      console.log('First product data:', data2[0])
    }
  }
}

testQuery()
