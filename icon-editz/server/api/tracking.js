// server/api/tracking.js
import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { withApi } from '../lib/handler.js'

const INTENT_SCORES = {
  product_view: 10,
  price_view: 15,
  repeat_view: 20,
  add_to_cart: 30,
  checkout_started: 40,
  purchase_completed: 100,
}

/**
 * Handle Product View & Intent tracking
 */
async function trackingHandler(req, res) {
  const action = req.query.action || req.body.action || 'view'

  if (action === 'view' || req.method === 'POST') {
    const {
      product_id,
      product_name,
      price = 0,
      session_id,
      customer_email = '',
      customer_phone = '',
      event_type = 'product_view',
    } = req.body || {}

    if (!product_id || !session_id) {
      return res.status(400).json({ success: false, message: 'Missing product_id or session_id' })
    }

    const cleanEmail = (customer_email || '').trim().toLowerCase()
    const cleanPhone = (customer_phone || '').trim()

    // 1. Check if customer already purchased this product
    let hasPurchased = false
    if (cleanEmail) {
      const { data: existingOrders } = await supabaseAdmin
        .from('orders')
        .select('id, payment_status, status')
        .eq('customer_email', cleanEmail)
        .eq('product_id', product_id)
        .limit(5)

      hasPurchased = (existingOrders || []).some((o) =>
        ['PAID', 'COMPLETED', 'SUCCESS', 'CAPTURED'].includes((o.payment_status || o.status || '').toUpperCase())
      )
    }

    // 2. Find customer_id if exists in public.customers
    let customerId = null
    if (cleanEmail) {
      const { data: custData } = await supabaseAdmin
        .from('customers')
        .select('id')
        .eq('email', cleanEmail)
        .maybeSingle()
      if (custData?.id) customerId = custData.id
    }

    // 3. Deduplication check: look for view with same session_id & product_id within last 10 mins
    const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    const { data: existingView } = await supabaseAdmin
      .from('product_views')
      .select('*')
      .eq('session_id', session_id)
      .eq('product_id', product_id)
      .gte('last_viewed_at', tenMinsAgo)
      .maybeSingle()

    const addedScore = INTENT_SCORES[event_type] || 10

    if (existingView) {
      // Update existing view row
      const newCount = (existingView.view_count || 1) + (event_type === 'product_view' ? 1 : 0)
      const newScore = (existingView.intent_score || 10) + (event_type === 'repeat_view' ? 20 : addedScore)
      const newCartStatus =
        event_type === 'purchase_completed'
          ? 'purchased'
          : event_type === 'checkout_started'
          ? 'abandoned'
          : event_type === 'add_to_cart'
          ? 'added'
          : existingView.cart_status || 'viewed'

      const updatePayload = {
        view_count: newCount,
        intent_score: newScore,
        last_event: event_type,
        cart_status: newCartStatus,
        purchased: hasPurchased || event_type === 'purchase_completed' || existingView.purchased,
        last_viewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      if (cleanEmail && !existingView.customer_email) updatePayload.customer_email = cleanEmail
      if (cleanPhone && !existingView.customer_phone) updatePayload.customer_phone = cleanPhone
      if (customerId && !existingView.customer_id) updatePayload.customer_id = customerId

      await supabaseAdmin.from('product_views').update(updatePayload).eq('id', existingView.id)

      return res.json({ success: true, message: 'View tracked', data: { id: existingView.id, intent_score: newScore } })
    } else {
      // Insert new view row
      const newCartStatus =
        event_type === 'purchase_completed'
          ? 'purchased'
          : event_type === 'checkout_started'
          ? 'abandoned'
          : event_type === 'add_to_cart'
          ? 'added'
          : 'viewed'

      const insertPayload = {
        product_id,
        product_name: product_name || 'Creative Product',
        price: Number(price) || 0,
        session_id,
        customer_email: cleanEmail || null,
        customer_phone: cleanPhone || null,
        customer_id: customerId,
        view_count: 1,
        intent_score: addedScore,
        last_event: event_type,
        cart_status: newCartStatus,
        purchased: hasPurchased || event_type === 'purchase_completed',
        first_viewed_at: new Date().toISOString(),
        last_viewed_at: new Date().toISOString(),
      }

      const { data: insertedView } = await supabaseAdmin.from('product_views').insert(insertPayload).select('*').single()

      return res.json({ success: true, message: 'New view recorded', data: insertedView })
    }
  }

  return res.status(405).json({ success: false, message: 'Method not allowed' })
}

export default withApi(['POST', 'GET'], trackingHandler)
