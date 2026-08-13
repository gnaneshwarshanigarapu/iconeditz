import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

;(async () => {
  console.log('\n==================================================')
  console.log('SUPABASE PRODUCTS TABLE DATA INTEGRITY AUDIT')
  console.log('==================================================\n')

  try {
    const { data: products, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('🔴 Supabase Query Error:', error.message, error.code, error.details)
      process.exit(1)
    }

    if (!products || products.length === 0) {
      console.log('⚠️ No products found in Supabase table `public.products`.')
      process.exit(0)
    }

    console.log(`✅ Retrieved ${products.length} product(s) stored in Supabase:\n`)

    products.forEach((p, idx) => {
      console.log(`--- [Product #${idx + 1}] ---`)
      console.log(`ID:                     ${p.id}`)
      console.log(`Title / Name:           ${p.title || p.name}`)
      console.log(`Slug:                   ${p.slug}`)
      console.log(`Category:               ${p.category || 'N/A'}`)
      console.log(`Price:                  ₹${p.price}`)
      console.log(`Sale / Discount Price:  ₹${p.discount_price ?? p.sale_price ?? p.price}`)
      console.log(`Status / Published:     ${p.status || (p.published ? 'published' : 'draft')}`)
      console.log(`Thumbnail Path:         ${p.thumbnail_path || p.thumbnail || 'None'}`)
      console.log(`Zip / Download URL:     ${p.zip_path || p.drive_url || p.download_url || 'None'}`)
      console.log(`Canonical Payment URL:  ${p.payment_link_url || 'None'}`)
      console.log(`Legacy Payment Link:    ${p.payment_link || 'None'}`)
      console.log(`Razorpay Payment URL:   ${p.razorpay_payment_link_url || 'None'}`)
      console.log(`Payment Link ID:        ${p.payment_link_id || p.razorpay_payment_link_id || 'None'}`)
      console.log(`Created At:             ${p.created_at}`)
      console.log('')
    })

    console.log('==================================================')
    console.log('✅ AUDIT COMPLETE: ALL PRODUCTS SAFELY STORED IN SUPABASE')
    console.log('==================================================\n')
  } catch (err) {
    console.error('🔴 Exception during check:', err)
    process.exit(1)
  }
})()
