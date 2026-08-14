import crypto from 'node:crypto'
import { createRequire } from 'node:module'
import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { authorizeAdmin } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'
import { getIpAddress } from '../lib/ip.js'
import { logPaymentAttempt } from '../lib/paymentAttemptLog.js'
import { syncCustomerOnPayment } from '../lib/customerSync.js'

const hash = (value) => value ? crypto.createHash('sha256').update(String(value).toLowerCase()).digest('hex') : undefined

const require = createRequire(import.meta.url)

let razorpayClient
const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null
  if (!razorpayClient) {
    const Razorpay = require('razorpay')
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  }
  return razorpayClient
}

/**
 * GET /api/admin — Full server-side aggregated dashboard metrics & Razorpay health check
 */
async function dashboard(req, res) {
  await authorizeAdmin(req)

  if (req.query.action === 'razorpay-health') {
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    const backendKeyPresent = Boolean(keyId)
    const backendSecretPresent = Boolean(keySecret)

    let apiReachable = false
    let apiMessage = ''

    if (backendKeyPresent && backendSecretPresent) {
      try {
        const rzp = getRazorpay()
        if (rzp) {
          await rzp.orders.all({ count: 1 })
          apiReachable = true
          apiMessage = 'Razorpay Gateway API authenticated and reachable'
        }
      } catch (err) {
        apiReachable = false
        apiMessage = err.message || 'Razorpay Gateway API unavailable'
      }
    } else {
      apiMessage = 'RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET missing on backend server'
    }

    return res.json({
      success: true,
      data: {
        backendKeyPresent,
        backendSecretPresent,
        apiReachable,
        apiMessage,
        keyIdPrefix: keyId ? `${keyId.slice(0, 8)}...` : null,
      },
    })
  }

  // Run all queries in parallel for maximum performance
  const [
    { data: productsList = [], count: productCount, error: productError },
    { data: allOrders = [], error: orderError },
    { count: customerCount, error: customerError },
    { data: attemptsList = [], error: attemptError },
    { count: downloadLogsCount, error: downloadError },
    { data: couponsList = [], error: couponError },
  ] = await Promise.all([
    supabaseAdmin.from('products').select('id, published, status', { count: 'exact' }),
    supabaseAdmin.from('orders').select('id, amount, total_amount, payment_status, status, customer_email, customer_name, customer_phone, user_email, email, razorpay_order_id, razorpay_payment_id, payment_method, product_name, created_at').order('created_at', { ascending: false }),
    supabaseAdmin.from('customers').select('id, email', { count: 'exact' }),
    supabaseAdmin.from('payment_attempts').select('id, order_id, razorpay_order_id, razorpay_payment_id, status, created_at').order('created_at', { ascending: false }),
    supabaseAdmin.from('download_logs').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('coupons').select('id, active_immediately, is_active, enabled', { count: 'exact' }),
  ])

  if (productError) console.warn('[GET /api/admin] Products query notice:', productError.message)
  if (orderError) throw orderError

  // 1. Products metrics
  const totalProducts = productCount !== null ? productCount : (productsList ? productsList.length : 0)
  const publishedProducts = (productsList || []).filter(
    (p) => p.published === true || p.status === 'published' || p.status === 'active' || p.published === undefined
  ).length

  // 2. Orders & Revenue metrics
  const paidStatuses = new Set(['paid', 'success', 'captured'])
  const paidOrders = allOrders.filter((o) => paidStatuses.has((o.payment_status || o.status || '').toLowerCase()))
  const pendingOrders = allOrders.filter((o) => (o.payment_status || o.status || '').toLowerCase() === 'pending')
  const failedOrders = allOrders.filter((o) => (o.payment_status || o.status || '').toLowerCase() === 'failed')
  const refundedOrders = allOrders.filter((o) => (o.payment_status || o.status || '').toLowerCase() === 'refunded')

  const paidRevenue = paidOrders.reduce((sum, o) => sum + Number(o.amount || o.total_amount || 0), 0)
  const pendingRevenue = pendingOrders.reduce((sum, o) => sum + Number(o.amount || o.total_amount || 0), 0)

  // 3. Customers metric (merge customers table count & unique customer emails from orders)
  const uniqueOrderEmails = new Set(
    allOrders.map((o) => (o.customer_email || o.user_email || o.email || '').trim().toLowerCase()).filter(Boolean)
  )
  const totalCustomers = Math.max(customerCount || 0, uniqueOrderEmails.size)

  // 4. Failed Payment Attempts (deduplicated by razorpay_order_id / order_id)
  const sessionMap = new Map()
  for (const att of attemptsList || []) {
    const k = att.razorpay_order_id || att.order_id || att.id
    if (!sessionMap.has(k)) {
      sessionMap.set(k, att)
    } else {
      const existingSt = (sessionMap.get(k).status || '').toLowerCase()
      if (existingSt !== 'captured' && (att.status || '').toLowerCase() === 'captured') {
        sessionMap.set(k, att)
      }
    }
  }
  const failedAttemptsCount = Array.from(sessionMap.values()).filter(
    (a) => (a.status || '').toLowerCase() === 'failed'
  ).length

  // 5. Downloads metric
  const totalDownloads = downloadLogsCount !== null && downloadLogsCount !== undefined
    ? downloadLogsCount
    : paidOrders.length

  // 6. Active Coupons metric
  const activeCoupons = (couponsList || []).filter(
    (c) => c.active_immediately !== false && c.is_active !== false && c.enabled !== false
  ).length

  // 7. Today's Sales calculation (UTC / Local date comparison)
  const todayStart = new Date()
  todayStart.setUTCHours(0, 0, 0, 0)
  const todayPaidOrders = paidOrders.filter((o) => o.created_at && new Date(o.created_at) >= todayStart)
  const todayRevenue = todayPaidOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0)

  // 8. Format latest orders for live transaction table
  const latestOrders = allOrders.slice(0, 15).map((o) => {
    const isPaid = paidStatuses.has((o.payment_status || o.status || '').toLowerCase())
    const isPending = (o.payment_status || o.status || '').toLowerCase() === 'pending'
    const isFailed = (o.payment_status || o.status || '').toLowerCase() === 'failed'

    let statusString = 'PENDING'
    if (isPaid) statusString = 'PAID'
    else if (isFailed) statusString = 'FAILED'
    else if (isPending) statusString = 'PENDING'
    else statusString = (o.payment_status || o.status || 'PENDING').toUpperCase()

    return {
      id: o.id,
      order_id: o.id,
      razorpay_order_id: o.razorpay_order_id || null,
      razorpay_payment_id: o.razorpay_payment_id || null,
      customer_name: o.customer_name || 'Customer',
      customer_email: o.customer_email || o.user_email || o.email || '—',
      customer_phone: o.customer_phone || '',
      product_name: o.product_name || 'Luts',
      amount: Number(o.amount || o.total_amount || 0),
      payment_status: statusString,
      status: statusString.toLowerCase(),
      payment_method: o.payment_method || 'razorpay',
      created_at: o.created_at,
    }
  })

  return res.json({
    success: true,
    data: {
      totalRevenue: paidRevenue,
      pendingRevenue,
      totalOrders: allOrders.length,
      paidOrders: paidOrders.length,
      pendingOrders: pendingOrders.length,
      failedOrders: failedAttemptsCount || failedOrders.length,
      refundedOrders: refundedOrders.length,
      totalProducts,
      publishedProducts,
      totalCustomers,
      totalDownloads,
      activeCoupons,
      todayOrders: todayPaidOrders.length,
      todayRevenue,
      latestOrders,
      syncedAt: new Date().toISOString(),
    },
  })
}

/**
 * PUT /api/admin — Razorpay Live Sync
 * Fetches live payment statuses from Razorpay API and reconciles with DB.
 */
async function razorpaySync(req, res) {
  await authorizeAdmin(req)

  const razorpay = getRazorpay()
  if (!razorpay) {
    return res.status(503).json({
      success: false,
      message: 'Razorpay API keys not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to environment.',
    })
  }

  // Fetch all orders that have a razorpay_order_id
  const { data: dbOrders = [], error } = await supabaseAdmin
    .from('orders')
    .select('id, razorpay_order_id, razorpay_payment_id, payment_status, status, amount, customer_name, customer_email, customer_phone, created_at')
    .not('razorpay_order_id', 'is', null)
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) throw error

  let synced = 0
  let updated = 0
  let failed = 0
  const syncResults = []

  for (const dbOrder of dbOrders) {
    const currentStatus = (dbOrder.payment_status || dbOrder.status || '').toLowerCase()

    // Skip already-refunded orders (final state)
    if (currentStatus === 'refunded') {
      synced++
      continue
    }

    try {
      // Fetch live order from Razorpay
      const rzpOrder = await razorpay.orders.fetch(dbOrder.razorpay_order_id)

      let newPaymentStatus = null
      let newStatus = null
      let razorpayPaymentId = dbOrder.razorpay_payment_id

      // Map Razorpay order status to our DB status
      if (rzpOrder.status === 'paid' && currentStatus !== 'paid') {
        newPaymentStatus = 'PAID'
        newStatus = 'paid'

        // Fetch the payment for this order to get payment ID
        try {
          const payments = await razorpay.orders.fetchPayments(dbOrder.razorpay_order_id)
          const capturedPayment = (payments?.items || []).find((p) => p.status === 'captured')
          if (capturedPayment) {
            razorpayPaymentId = capturedPayment.id
          }
        } catch { /* payment fetch is best-effort */ }

      } else if (rzpOrder.status === 'attempted' && currentStatus === 'pending') {
        // Order was attempted but not paid — mark as failed
        newPaymentStatus = 'failed'
        newStatus = 'failed'
      }
      // 'created' status in Razorpay = pending in our system, no change needed

      if (newPaymentStatus && newPaymentStatus.toLowerCase() !== currentStatus) {
        const updatePayload = {
          payment_status: newPaymentStatus,
          status: newStatus,
        }
        if (razorpayPaymentId) updatePayload.razorpay_payment_id = razorpayPaymentId

        await supabaseAdmin
          .from('orders')
          .update(updatePayload)
          .eq('id', dbOrder.id)

        // If newly marked as PAID, sync customer LTV
        if (newPaymentStatus === 'PAID') {
          await syncCustomerOnPayment({
            name: dbOrder.customer_name,
            email: dbOrder.customer_email,
            phone: dbOrder.customer_phone,
          })
        }

        // Log the sync event as a payment attempt
        await logPaymentAttempt({
          order_id: dbOrder.id,
          razorpay_order_id: dbOrder.razorpay_order_id,
          razorpay_payment_id: razorpayPaymentId,
          amount: dbOrder.amount,
          currency: 'INR',
          status: newPaymentStatus.toLowerCase() === 'paid' ? 'captured' : newPaymentStatus.toLowerCase(),
          customer_name: dbOrder.customer_name,
          customer_email: dbOrder.customer_email,
          customer_phone: dbOrder.customer_phone,
          webhook_event: `admin.sync.${rzpOrder.status}`,
          raw_response: rzpOrder,
        }).catch(() => {})

        updated++
        syncResults.push({
          orderId: dbOrder.id.slice(0, 8),
          razorpayOrderId: dbOrder.razorpay_order_id,
          previousStatus: currentStatus,
          newStatus: newPaymentStatus,
          razorpayStatus: rzpOrder.status,
        })
      }

      synced++
    } catch (err) {
      failed++
      console.error(`[Razorpay Sync] Failed for order ${dbOrder.id}:`, err.message)
    }
  }

  return res.json({
    success: true,
    data: {
      totalProcessed: dbOrders.length,
      synced,
      updated,
      failed,
      results: syncResults,
      syncedAt: new Date().toISOString(),
    },
  })
}

/**
 * POST /api/admin — Meta CAPI analytics event
 */
async function analytics(req, res) {
  const { eventName, eventData, fbp, fbc, externalId, email, phone } = req.body || {}
  if (!eventName) throw Object.assign(new Error('eventName is required'), { status: 400 })
  console.info('Meta CAPI Event:', { event_name: eventName, event_time: Math.floor(Date.now() / 1000), user_data: { client_ip_address: getIpAddress(req), client_user_agent: req.headers['user-agent'], fbp, fbc, external_id: externalId, em: hash(email), ph: hash(phone) }, custom_data: eventData, event_source_url: req.headers.referer, action_source: 'website' })
  return res.json({ success: true })
}

export default withApi({ GET: dashboard, POST: analytics, PUT: razorpaySync })
