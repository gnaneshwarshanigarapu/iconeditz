import { supabaseAdmin } from './supabaseAdmin.js'

/**
 * Logs a payment attempt (initiated, captured, failed, refunded) to payment_attempts table.
 * Accepts both `error_code`/`error_description` and `gateway_error_code`/`gateway_error_description`
 * for backward compatibility — maps to the actual DB columns `gateway_error_code` / `gateway_error_description`.
 */
export async function logPaymentAttempt({
  order_id,
  razorpay_order_id,
  razorpay_payment_id,
  amount,
  currency = 'INR',
  status = 'initiated',
  payment_method = 'razorpay',
  customer_name,
  customer_email,
  customer_phone,
  error_code,
  error_description,
  gateway_error_code,
  gateway_error_description,
  webhook_event,
  retry_count,
  recovery_email_sent,
  raw_response,
}) {
  try {
    const normStatus = (status || 'initiated').toLowerCase() === 'paid' ? 'captured' : (status || 'initiated').toLowerCase()
    const targetRazorpayOrderId = razorpay_order_id || null
    const targetOrderId = order_id ? String(order_id) : null
    const targetPaymentId = razorpay_payment_id || null

    const payload = {
      order_id: targetOrderId,
      razorpay_order_id: targetRazorpayOrderId,
      razorpay_payment_id: targetPaymentId,
      amount: Number(amount || 0),
      currency: currency || 'INR',
      status: normStatus,
      payment_method: payment_method || 'razorpay',
      customer_name: customer_name || null,
      customer_email: customer_email ? customer_email.trim().toLowerCase() : null,
      customer_phone: customer_phone || null,
      gateway_error_code: gateway_error_code || error_code || null,
      gateway_error_description: gateway_error_description || error_description || null,
      webhook_event: webhook_event || null,
      retry_count: Number(retry_count || 1),
      recovery_email_sent: Boolean(recovery_email_sent),
      raw_response: raw_response || {},
      updated_at: new Date().toISOString(),
    }

    // 1. Search for an existing record matching razorpay_order_id, razorpay_payment_id, or order_id
    let existingRecord = null
    if (targetRazorpayOrderId) {
      const { data } = await supabaseAdmin
        .from('payment_attempts')
        .select('*')
        .eq('razorpay_order_id', targetRazorpayOrderId)
        .order('created_at', { ascending: false })
        .limit(1)
      if (data && data.length > 0) existingRecord = data[0]
    }

    if (!existingRecord && targetPaymentId) {
      const { data } = await supabaseAdmin
        .from('payment_attempts')
        .select('*')
        .eq('razorpay_payment_id', targetPaymentId)
        .order('created_at', { ascending: false })
        .limit(1)
      if (data && data.length > 0) existingRecord = data[0]
    }

    if (!existingRecord && targetOrderId) {
      const { data } = await supabaseAdmin
        .from('payment_attempts')
        .select('*')
        .eq('order_id', targetOrderId)
        .order('created_at', { ascending: false })
        .limit(1)
      if (data && data.length > 0) existingRecord = data[0]
    }

    if (existingRecord) {
      // If existing record was already captured, maintain captured status unless explicitly refunded
      const finalStatus =
        existingRecord.status === 'captured' && normStatus !== 'refunded'
          ? 'captured'
          : normStatus

      const updateData = {
        ...payload,
        status: finalStatus,
        razorpay_payment_id: targetPaymentId || existingRecord.razorpay_payment_id,
        razorpay_order_id: targetRazorpayOrderId || existingRecord.razorpay_order_id,
        order_id: targetOrderId || existingRecord.order_id,
        customer_name: customer_name || existingRecord.customer_name,
        customer_email: customer_email ? customer_email.trim().toLowerCase() : existingRecord.customer_email,
        customer_phone: customer_phone || existingRecord.customer_phone,
        amount: Number(amount || existingRecord.amount || 0),
        gateway_error_code: normStatus === 'captured' ? null : payload.gateway_error_code || existingRecord.gateway_error_code,
        gateway_error_description: normStatus === 'captured' ? null : payload.gateway_error_description || existingRecord.gateway_error_description,
      }

      const { data, error } = await supabaseAdmin
        .from('payment_attempts')
        .update(updateData)
        .eq('id', existingRecord.id)
        .select()
        .maybeSingle()

      if (error) console.warn('Payment attempt log update warning:', error.message)
      return data || { ...existingRecord, ...updateData }
    }

    // 2. Insert new record if no existing attempt session exists
    const insertPayload = {
      ...payload,
      created_at: new Date().toISOString(),
    }

    const { data, error } = await supabaseAdmin
      .from('payment_attempts')
      .insert([insertPayload])
      .select()
      .maybeSingle()

    if (error) {
      console.warn('Payment attempt log insert warning:', error.message)
    }

    return data || insertPayload
  } catch (err) {
    console.error('Payment attempt log exception:', err.message)
    return null
  }
}

