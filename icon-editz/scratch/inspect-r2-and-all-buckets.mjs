import dotenv from 'dotenv'
import { R2StorageProvider } from '../server/lib/storage/providers/R2StorageProvider.js'

dotenv.config({ path: '.env' })

async function inspectR2() {
  try {
    const r2 = new R2StorageProvider()
    const list = await r2.list({ folder: '' })
    console.log(`R2 objects count (root): ${list?.length || 0}`)
    for (const item of (list || []).slice(0, 20)) {
      console.log(' - R2 Item:', item.key, '| Name:', item.name, '| URL:', item.url)
    }
  } catch (err) {
    console.log('R2 inspection note:', err.message)
  }
}

inspectR2().catch(console.error)
