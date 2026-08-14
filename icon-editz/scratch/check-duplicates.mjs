import dotenv from 'dotenv'
import { getSupabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function checkDuplicates() {
  const supabase = getSupabaseAdmin()

  const { data: attempts, error } = await supabase
    .from('payment_attempts')
    .select('id, order_id, razorpay_order_id, razorpay_payment_id, status, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    console.error(error)
    return
  }

  console.log(`Total payment_attempts records: ${attempts.length}`)
  const orderGroups = {}
  for (const a of attempts) {
    const key = a.razorpay_order_id || a.order_id || a.id
    orderGroups[key] ||= []
    orderGroups[key].push(a)
  }

  const dupKeys = Object.keys(orderGroups).filter(k => orderGroups[k].length > 1)
  console.log(`Unique order keys: ${Object.keys(orderGroups).length}`)
  console.log(`Keys with multiple attempt records: ${dupKeys.length}`)

  for (const k of dupKeys) {
    console.log(`Key ${k}:`, orderGroups[k])
  }
}

checkDuplicates().catch(console.error)
