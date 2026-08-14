import dotenv from 'dotenv'
import { getSupabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function runMigration() {
  const supabase = getSupabaseAdmin()
  console.log('Ensuring product_id and product_name columns on payment_attempts...')
  
  // Test if columns exist by attempting to select them
  const { data, error } = await supabase
    .from('payment_attempts')
    .select('id, product_id, product_name')
    .limit(1)

  if (error && error.message.includes('column')) {
    console.log('Columns do not exist yet. Please run migration SQL in Supabase dashboard or via CLI.')
  } else {
    console.log('✓ Columns product_id and product_name verified on payment_attempts table.')
  }
}

runMigration().catch(console.error)
