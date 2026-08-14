import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function testDirectQueries() {
  const [
    { data: productsList = [], count: productCount, error: productError },
    { data: allOrders = [], error: orderError },
    { count: customerCount, error: customerError },
    { data: attemptsList = [], error: attemptError },
    { count: downloadLogsCount, error: downloadError },
    { data: couponsList = [], error: couponError },
  ] = await Promise.all([
    supabaseAdmin.from('products').select('id, published, status', { count: 'exact' }),
    supabaseAdmin
      .from('orders')
      .select('id, amount, total_amount, payment_status, status, customer_name, customer_email, customer_phone, razorpay_order_id, razorpay_payment_id, payment_method, product_name, created_at')
      .order('created_at', { ascending: false }),
    supabaseAdmin.from('customers').select('id, email', { count: 'exact' }),
    supabaseAdmin.from('payment_attempts').select('id, order_id, razorpay_order_id, razorpay_payment_id, status, created_at').order('created_at', { ascending: false }),
    supabaseAdmin.from('download_logs').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('coupons').select('id, active_immediately', { count: 'exact' }),
  ])

  console.log('--- DIRECT DASHBOARD AGGREGATION RESULT ---')
  console.log('productError:', productError)
  console.log('orderError:', orderError)
  console.log('customerError:', customerError)
  console.log('attemptError:', attemptError)
  console.log('downloadError:', downloadError)
  console.log('couponError:', couponError)

  console.log('\nFetched Orders count:', allOrders.length)
  console.log('Sample Order Customer Email:', allOrders[0]?.customer_email)
  console.log('Sample Order Amount:', allOrders[0]?.amount)
  console.log('Sample Order Payment Status:', allOrders[0]?.payment_status)
}

testDirectQueries().catch(console.error)
