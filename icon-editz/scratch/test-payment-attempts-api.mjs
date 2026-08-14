import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function testDeduplicationLogic() {
  const { data: rawAttempts = [] } = await supabaseAdmin
    .from('payment_attempts')
    .select('*')
    .order('created_at', { ascending: false })

  const { data: orders = [] } = await supabaseAdmin
    .from('orders')
    .select('id, razorpay_order_id, razorpay_payment_id, product_name, customer_name, customer_email, customer_phone, amount, payment_status, created_at')

  console.log(`Raw attempts count: ${rawAttempts.length}`)
  console.log(`Orders count: ${orders.length}`)

  const sessionMap = new Map()
  for (const att of rawAttempts) {
    const key = att.razorpay_order_id || att.order_id || att.id
    const existing = sessionMap.get(key)
    const rawSt = (att.status || 'initiated').toLowerCase()
    const isCaptured = rawSt === 'captured' || rawSt === 'paid' || rawSt === 'success'

    if (!existing) {
      sessionMap.set(key, { ...att })
    } else {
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
    }
  }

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
        customer_name: o.customer_name || 'Customer',
        customer_email: o.customer_email || '',
        customer_phone: o.customer_phone || '',
        created_at: o.created_at,
      })
    }
  }

  console.log(`Deduplicated sessions count: ${sessionMap.size}`)
  const sample = Array.from(sessionMap.values()).slice(0, 3)
  console.log('Sample Deduplicated Sessions:', JSON.stringify(sample, null, 2))
}

testDeduplicationLogic().catch(console.error)
