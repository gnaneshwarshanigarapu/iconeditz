import dotenv from 'dotenv'
import { getSupabaseAdmin } from '../server/lib/supabaseAdmin.js'
import { storageService } from '../server/lib/storage/StorageService.js'

dotenv.config({ path: '.env' })

async function inspectSubfolders() {
  const supabase = getSupabaseAdmin()

  console.log('=== LISTING UPLOADS/VIDEOS IN SUPABASE STORAGE ===')
  const { data: videoFiles, error } = await supabase.storage
    .from('uploads')
    .list('videos', { limit: 100 })

  if (error) {
    console.error('Error listing uploads/videos:', error)
  } else {
    console.log(`Found ${videoFiles?.length || 0} files inside 'uploads/videos':`)
    for (const f of videoFiles || []) {
      const publicUrl = supabase.storage.from('uploads').getPublicUrl(`videos/${f.name}`).data?.publicUrl
      console.log(` - ${f.name} | Size: ${f.metadata?.size || 'N/A'} | URL: ${publicUrl}`)
    }
  }

  console.log('\n=== LISTING ALL RECURSIVE FOLDERS IN UPLOADS ===')
  const { data: rootItems } = await supabase.storage.from('uploads').list('', { limit: 100 })
  console.log('Root items in uploads bucket:', rootItems)

  for (const item of rootItems || []) {
    if (!item.metadata) {
      // It is a directory
      const { data: subItems } = await supabase.storage.from('uploads').list(item.name, { limit: 100 })
      console.log(`Subfolder '${item.name}' contains ${subItems?.length || 0} items:`)
      for (const sf of subItems || []) {
        console.log(`   -> ${item.name}/${sf.name}`)
      }
    }
  }
}

inspectSubfolders().catch(console.error)
