// scratch/test-products-query.mjs
import dotenv from 'dotenv'
dotenv.config({ path: '.env' })
dotenv.config({ path: '.env.local' })
dotenv.config({ path: 'icon-editz/.env' })
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://airzrnsiuzbdugmmcmts.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const client = createClient(supabaseUrl, supabaseServiceKey)

async function test() {
  console.log('--- 1. Testing selecting id, title, category, price, discountPrice, thumbnail ---')
  const { data: data1, error: err1 } = await client
    .from('products')
    .select('id, title, category, price, discountPrice, thumbnail')
    .order('created_at', { ascending: false })

  console.log('Query 1 error:', err1)
  console.log('Query 1 data:', data1)

  console.log('\n--- 2. Testing selecting id, title, category, price, discount_price, thumbnail_path, published ---')
  const { data: data2, error: err2 } = await client
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  console.log('Query 2 error:', err2)
  console.log('Query 2 count:', data2?.length)
  if (data2 && data2.length > 0) {
    console.log('Product columns:', Object.keys(data2[0]))
    console.log('Sample product:', data2[0])
  }
}

test()
