import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { authorizeAdmin } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'
import { logPaymentAttempt } from '../lib/paymentAttemptLog.js'

async function listPaymentAttempts(req, res) {
  await authorizeAdmin(req)

  const page = Math.max(1, parseInt(req.query.page || '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)))
  const statusFilter = (req.query.status || '').toLowerCase().trim()
  const searchQuery = (req.query.search || req.query.q || '').toLowerCase().trim()

  // 1. Fetch raw attempts from database
  const { data: rawAttempts = [], error: attError } = await supabaseAdmin
    .from('payment_attempts')
    .select('*')
    .order('created_at', { ascending: false })

  if (attError) {
    console.error('[GET /api/payment-attempts] DB Error:', attError.message)
    throw attError
  }

  // 2. Fetch orders to enrich product information and internal UUIDs
  const { data: orders = [] } = await supabaseAdmin
    .from('orders')
    .select('id, razorpay_order_id, razorpay_payment_id, product_name, product_id, customer_name, customer_email, customer_phone, amount, payment_status, created_at')

  const orderMap = new Map()
  for (const o of orders) {
    if (o.id) orderMap.set(o.id, o)
    if (o.razorpay_order_id) orderMap.set(o.razorpay_order_id, o)
  }

  // 3. Deduplicate / aggregate attempt records by transaction session key (razorpay_order_id or order_id)
  const sessionMap = new Map()

  for (const att of rawAttempts) {
    const key = att.razorpay_order_id || att.order_id || att.id
    const existing = sessionMap.get(key)

    const rawSt = (att.status || 'initiated').toLowerCase()
    const isCaptured = rawSt === 'captured' || rawSt === 'paid' || rawSt === 'success'

    if (!existing) {
      sessionMap.set(key, { ...att })
    } else {
      // Prioritize captured status over initiated/failed, and keep best available fields
      const existingSt = (existing.status || 'initiated').toLowerCase()
      const existingCaptured = existingSt === 'captured' || existingSt === 'paid' || existingSt === 'success'

      if (!existingCaptured && isCaptured) {
        existing.status = 'captured'
      }

      existing.razorpay_payment_id ||= att.razorpay_payment_id
      existing.razorpay_order_id ||= att.razorpay_order_id
      existing.order_id ||= att.order_id
      existing.customer_name ||= att.customer_name
      existing.customer_email ||= att.customer_email
      existing.customer_phone ||= att.customer_phone
      existing.amount ||= att.amount
      existing.payment_method ||= att.payment_method
      existing.gateway_error_code ||= att.gateway_error_code || att.error_code
      existing.gateway_error_description ||= att.gateway_error_description || att.error_description
      if (new Date(att.created_at) < new Date(existing.created_at)) {
        existing.created_at = att.created_at
      }
    }
  }

  // Also include any order from orders table that didn't have an explicit payment_attempts record
  for (const o of orders) {
    const key = o.razorpay_order_id || o.id
    if (!sessionMap.has(key)) {
      const isPaid = (o.payment_status || '').toUpperCase() === 'PAID'
      sessionMap.set(key, {
        id: o.id,
        order_id: o.id,
        razorpay_order_id: o.razorpay_order_id || null,
        razorpay_payment_id: o.razorpay_payment_id || null,
        amount: Number(o.amount || 0),
        currency: 'INR',
        status: isPaid ? 'captured' : 'pending',
        payment_method: 'razorpay',
        customer_name: o.customer_name || 'Customer',
        customer_email: o.customer_email || '',
        customer_phone: o.customer_phone || '',
        created_at: o.created_at,
      })
    }
  }

  // 4. Format canonical payment attempt objects
  const allFormatted = Array.from(sessionMap.values()).map((att) => {
    const matchedOrder = (att.razorpay_order_id && orderMap.get(att.razorpay_order_id)) || (att.order_id && orderMap.get(att.order_id)) || null
    const rawStatus = (att.status || 'initiated').toLowerCase()

    let normalizedStatus = 'PENDING'
    if (rawStatus === 'captured' || rawStatus === 'paid' || rawStatus === 'success') {
      normalizedStatus = 'CAPTURED'
    } else if (rawStatus === 'failed') {
      normalizedStatus = 'FAILED'
    } else if (rawStatus === 'cancelled' || rawStatus === 'expired') {
      normalizedStatus = 'CANCELLED'
    } else if (rawStatus === 'refunded') {
      normalizedStatus = 'REFUNDED'
    } else if (rawStatus === 'authorized') {
      normalizedStatus = 'AUTHORIZED'
    } else {
      normalizedStatus = 'PENDING'
    }

    const productTitle = att.product_name || matchedOrder?.product_name || 'Luts'
    const customerEmail = att.customer_email || matchedOrder?.customer_email || '—'
    const customerName = att.customer_name || matchedOrder?.customer_name || 'Customer'
    const customerPhone = att.customer_phone || matchedOrder?.customer_phone || '—'
    const amountVal = Number(att.amount || matchedOrder?.amount || 0)

    let step = 'started'
    if (normalizedStatus === 'CAPTURED') step = 'captured'
    else if (normalizedStatus === 'FAILED') step = 'failed'
    else if (normalizedStatus === 'CANCELLED') step = 'expired'
    else if (normalizedStatus === 'AUTHORIZED') step = 'intent'

    return {
      id: att.id,
      orderId: att.order_id || matchedOrder?.id || '—',
      razorpayOrderId: att.razorpay_order_id || matchedOrder?.razorpay_order_id || '—',
      paymentId: att.razorpay_payment_id || matchedOrder?.razorpay_payment_id || '—',
      customerName,
      customerEmail,
      customerPhone,
      productTitle,
      category: 'Assets',
      amount: amountVal,
      currency: att.currency || 'INR',
      status: normalizedStatus,
      paymentMethod: att.payment_method || matchedOrder?.payment_method || '—',
      gatewayMessage: normalizedStatus === 'CAPTURED'
        ? 'Payment Verified and Asset Delivered'
        : att.gateway_error_description || att.gateway_error_code || 'Checkout Initiated - Awaiting Payment',
      step,
      createdAt: att.created_at,
    }
  })

  // Sort by date descending
  allFormatted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  // Calculate stats metrics across ALL deduplicated records
  const pendingCount = allFormatted.filter((a) => a.status === 'PENDING' || a.status === 'AUTHORIZED').length
  const failedCount = allFormatted.filter((a) => a.status === 'FAILED').length
  const cancelledCount = allFormatted.filter((a) => a.status === 'CANCELLED').length
  const capturedCount = allFormatted.filter((a) => a.status === 'CAPTURED').length
  const recoveryRate = allFormatted.length ? Math.round((capturedCount / allFormatted.length) * 100) : 0

  // 5. Apply Status and Search Filtering
  const filtered = allFormatted.filter((att) => {
    if (statusFilter && statusFilter !== 'all') {
      const s = att.status.toLowerCase()
      if (statusFilter === 'captured' || statusFilter === 'success' || statusFilter === 'paid') {
        if (s !== 'captured') return false
      } else if (statusFilter === 'failed') {
        if (s !== 'failed') return false
      } else if (statusFilter === 'pending') {
        if (s !== 'pending' && s !== 'authorized') return false
      } else if (statusFilter === 'cancelled') {
        if (s !== 'cancelled') return false
      }
    }

    if (searchQuery) {
      const text = `${att.id} ${att.orderId} ${att.razorpayOrderId} ${att.paymentId} ${att.customerName} ${att.customerEmail} ${att.customerPhone} ${att.productTitle} ${att.status}`.toLowerCase()
      if (!text.includes(searchQuery)) return false
    }

    return true
  })

  // 6. Pagination
  const total = filtered.length
  const totalPages = Math.ceil(total / limit) || 1
  const startIndex = (page - 1) * limit
  const paginated = filtered.slice(startIndex, startIndex + limit)

  return res.json({
    success: true,
    attempts: paginated,
    data: paginated,
    total,
    page,
    limit,
    totalPages,
    metrics: {
      pendingCount,
      failedCount,
      cancelledCount,
      capturedCount,
      recoveryRate,
    },
  })
}

async function recordPaymentAttempt(req, res) {
  const {
    order_id,
    razorpay_order_id,
    razorpay_payment_id,
    amount,
    currency,
    status,
    payment_method,
    customer_name,
    customer_email,
    customer_phone,
    gateway_error_code,
    gateway_error_description,
    webhook_event,
    retry_count,
    raw_response,
  } = req.body || {}

  const result = await logPaymentAttempt({
    order_id,
    razorpay_order_id,
    razorpay_payment_id,
    amount,
    currency: currency || 'INR',
    status: status || 'failed',
    payment_method: payment_method || 'UPI',
    customer_name,
    customer_email,
    customer_phone,
    gateway_error_code: gateway_error_code || 'BAD_REQUEST_PAYMENT_TIMED_OUT',
    gateway_error_description: gateway_error_description || 'Customer - Payment Timed Out',
    webhook_event: webhook_event || 'payment.failed',
    retry_count: retry_count || 1,
    raw_response: raw_response || {},
  })

  return res.status(201).json({ success: true, data: result })
}

export default withApi({ GET: listPaymentAttempts, POST: recordPaymentAttempt })
