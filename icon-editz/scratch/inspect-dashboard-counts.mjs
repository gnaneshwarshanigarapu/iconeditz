import dotenv from 'dotenv'
import { getSupabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function inspectCounts() {
  const supabase = getSupabaseAdmin()

  // 1. Products
  const { data: products, count: totalProducts, error: prodErr } = await supabase
    .from('products')
    .select('id, title, published, status', { count: 'exact' })
  const publishedProducts = (products || []).filter(p => p.published === true || p.status === 'published' || p.status === 'active' || p.published === undefined).length

  // 2. Orders
  const { data: orders, count: totalOrders, error: ordErr } = await supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })

  const paidStatuses = new Set(['paid', 'success', 'captured'])
  const paidOrders = (orders || []).filter(o => paidStatuses.has((o.payment_status || o.status || '').toLowerCase()))
  const pendingOrders = (orders || []).filter(o => (o.payment_status || o.status || '').toLowerCase() === 'pending')

  const totalPaidRevenue = paidOrders.reduce((sum, o) => sum + Number(o.amount || o.total_amount || 0), 0)
  const pendingRevenue = pendingOrders.reduce((sum, o) => sum + Number(o.amount || o.total_amount || 0), 0)

  // 3. Customers
  const { data: customers, count: totalCustomers, error: custErr } = await supabase
    .from('customers')
    .select('*', { count: 'exact' })

  const uniqueCustomerEmailsFromOrders = new Set((orders || []).map(o => (o.customer_email || o.email || '').trim().toLowerCase()).filter(Boolean))

  // 4. Payment attempts & Failed payments
  const { data: attempts, count: totalAttempts, error: attErr } = await supabase
    .from('payment_attempts')
    .select('*', { count: 'exact' })

  // Group attempts by razorpay_order_id / order_id
  const attemptMap = new Map()
  for (const a of (attempts || [])) {
    const k = a.razorpay_order_id || a.order_id || a.id
    if (!attemptMap.has(k)) {
      attemptMap.set(k, a)
    } else {
      const existingSt = (attemptMap.get(k).status || '').toLowerCase()
      if (existingSt !== 'captured' && (a.status || '').toLowerCase() === 'captured') {
        attemptMap.set(k, a)
      }
    }
  }
  const failedAttemptsCount = Array.from(attemptMap.values()).filter(a => (a.status || '').toLowerCase() === 'failed').length

  // 5. Downloads
  const { data: downloads, count: totalDownloads, error: dlErr } = await supabase
    .from('download_logs')
    .select('*', { count: 'exact' })

  // 6. Coupons
  const { data: coupons, count: totalCoupons, error: cpnErr } = await supabase
    .from('coupons')
    .select('*', { count: 'exact' })

  const activeCoupons = (coupons || []).filter(c => c.active_immediately !== false && c.is_active !== false && c.enabled !== false).length

  // 7. Today's Sales
  const todayStart = new Date()
  todayStart.setUTCHours(0, 0, 0, 0)
  const todayPaid = paidOrders.filter(o => new Date(o.created_at) >= todayStart)
  const todayRevenue = todayPaid.reduce((sum, o) => sum + Number(o.amount || 0), 0)

  console.log('--- SUPABASE DASHBOARD METRICS ---')
  console.log('Total Products:', totalProducts, `(Published: ${publishedProducts})`)
  console.log('Total Orders:', totalOrders, `(Paid: ${paidOrders.length}, Pending: ${pendingOrders.length})`)
  console.log('Paid Revenue: ₹' + totalPaidRevenue, `(Pending: ₹${pendingRevenue})`)
  console.log('Total Customers:', totalCustomers, `(Unique Order Emails: ${uniqueCustomerEmailsFromOrders.size})`)
  console.log('Download Logs Count:', totalDownloads, `(Paid Orders count: ${paidOrders.length})`)
  console.log('Failed Attempts Count:', failedAttemptsCount)
  console.log('Coupons Count:', totalCoupons, `(Active: ${activeCoupons})`)
  console.log("Today's Sales:", todayPaid.length, 'orders, ₹' + todayRevenue)
}

inspectCounts().catch(console.error)
