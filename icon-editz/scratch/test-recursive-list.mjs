import dotenv from 'dotenv'
import { SupabaseStorageProvider } from '../server/lib/storage/providers/SupabaseStorageProvider.js'

dotenv.config({ path: '.env' })

async function testRecursiveList() {
  const provider = new SupabaseStorageProvider()
  const items = await provider.list({ folder: '' })

  console.log(`--- RECURSIVE SUPABASE STORAGE LIST RESULT (${items.length} items) ---`)
  for (const item of items) {
    console.log(`Key: ${item.key} | Name: ${item.name} | Size: ${(item.size / 1024 / 1024).toFixed(2)} MB | URL: ${item.url}`)
  }
}

testRecursiveList().catch(console.error)
