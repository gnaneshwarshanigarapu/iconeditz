import dotenv from 'dotenv'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function inspectSchema() {
  // 1. Fetch 1 row from orders
  const { data: orderSample, error: orderErr } = await supabaseAdmin
    .from('orders')
    .select('*')
    .limit(1)

  console.log('--- ORDERS TABLE SCHEMA ---')
  if (orderErr) {
    console.error('Order query error:', orderErr)
  } else if (orderSample && orderSample.length > 0) {
    console.log('Orders Columns:', Object.keys(orderSample[0]))
    console.log('Orders Sample Row:', orderSample[0])
  } else {
    console.log('Orders table is empty.')
  }

  // 2. Fetch 1 row from payment_attempts
  const { data: attemptSample, error: attErr } = await supabaseAdmin
    .from('payment_attempts')
    .select('*')
    .limit(1)

  console.log('\n--- PAYMENT_ATTEMPTS TABLE SCHEMA ---')
  if (attErr) {
    console.error('Attempt query error:', attErr)
  } else if (attemptSample && attemptSample.length > 0) {
    console.log('Payment Attempts Columns:', Object.keys(attemptSample[0]))
    console.log('Payment Attempts Sample Row:', attemptSample[0])
  } else {
    console.log('Payment Attempts table is empty.')
  }

  // 3. Fetch 1 row from customers
  const { data: custSample, error: custErr } = await supabaseAdmin
    .from('customers')
    .select('*')
    .limit(1)

  console.log('\n--- CUSTOMERS TABLE SCHEMA ---')
  if (custErr) {
    console.error('Customer query error:', custErr)
  } else if (custSample && custSample.length > 0) {
    console.log('Customers Columns:', Object.keys(custSample[0]))
  }

  // 4. Fetch 1 row from products
  const { data: prodSample, error: prodErr } = await supabaseAdmin
    .from('products')
    .select('*')
    .limit(1)

  console.log('\n--- PRODUCTS TABLE SCHEMA ---')
  if (prodErr) {
    console.error('Products query error:', prodErr)
  } else if (prodSample && prodSample.length > 0) {
    console.log('Products Columns:', Object.keys(prodSample[0]))
  }

  // 5. Fetch 1 row from coupons
  const { data: couponSample, error: couponErr } = await supabaseAdmin
    .from('coupons')
    .select('*')
    .limit(1)

  console.log('\n--- COUPONS TABLE SCHEMA ---')
  if (couponErr) {
    console.error('Coupons query error:', couponErr)
  } else if (couponSample && couponSample.length > 0) {
    console.log('Coupons Columns:', Object.keys(couponSample[0]))
  }
}

inspectSchema().catch(console.error)
