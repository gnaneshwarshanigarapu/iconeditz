import dotenv from 'dotenv'
import { getSupabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function inspectAttemptsOnly() {
  const supabase = getSupabaseAdmin()

  const { data: attempts, error: attErr } = await supabase
    .from('payment_attempts')
    .select('*')
    .order('created_at', { ascending: false })

  console.log('--- PAYMENT ATTEMPTS (TOTAL COUNT: ' + (attempts ? attempts.length : 0) + ') ---')
  if (attErr) {
    console.error('Error:', attErr)
  } else {
    console.log(JSON.stringify(attempts, null, 2))
  }
}

inspectAttemptsOnly().catch(console.error)
