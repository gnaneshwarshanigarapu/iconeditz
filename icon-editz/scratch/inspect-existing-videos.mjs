import dotenv from 'dotenv'
import { getSupabaseAdmin } from '../server/lib/supabaseAdmin.js'
import { storageService } from '../server/lib/storage/StorageService.js'

dotenv.config({ path: '.env' })

async function inspectExistingVideos() {
  const supabase = getSupabaseAdmin()

  console.log('=== 1. SEARCHING PROJECTS TABLE ===')
  const { data: projects, error: projErr } = await supabase
    .from('projects')
    .select('*')
  if (projErr) console.log('Projects error:', projErr.message)
  else {
    console.log(`Found ${projects?.length || 0} projects.`)
    for (const p of (projects || [])) {
      console.log('Project:', p.title || p.name, '| Video URLs:', p.video_url || p.videoUrl || p.demo_video || p.video || 'None')
    }
  }

  console.log('\n=== 2. SEARCHING PRODUCTS TABLE ===')
  const { data: products, error: prodErr } = await supabase
    .from('products')
    .select('id, title, demo_video, video_thumbnail_url')
  if (prodErr) console.log('Products error:', prodErr.message)
  else {
    console.log(`Found ${products?.length || 0} products.`)
    for (const p of (products || [])) {
      if (p.demo_video || p.video_thumbnail_url) {
        console.log('Product:', p.title, '| Demo Video:', p.demo_video)
      }
    }
  }

  console.log('\n=== 3. SEARCHING PAGE_CONTENT / CMS TABLES ===')
  const { data: pages, error: pageErr } = await supabase
    .from('page_content')
    .select('*')
  if (pageErr) console.log('Page content error:', pageErr.message)
  else {
    console.log(`Found ${pages?.length || 0} page_content rows.`)
    for (const pg of (pages || [])) {
      const str = JSON.stringify(pg)
      const matches = str.match(/https?:\/\/[^"\s]+\.(mp4|webm|mov|mkv|ogg|avi)/gi)
      if (matches) {
        console.log('Page Content Section:', pg.section_key || pg.page_slug, '| Videos found:', matches)
      }
    }
  }

  console.log('\n=== 4. LISTING STORAGE PROVIDER OBJECTS ===')
  try {
    const listRoot = await storageService.list({ folder: '' })
    console.log(`Root storage objects count: ${listRoot?.length || 0}`)
    for (const item of (listRoot || []).slice(0, 20)) {
      console.log('  Item:', item.key, '| Name:', item.name, '| URL:', item.url)
    }
    const listUploads = await storageService.list({ folder: 'uploads' })
    console.log(`Uploads folder objects count: ${listUploads?.length || 0}`)
    for (const item of (listUploads || []).slice(0, 20)) {
      console.log('  Upload Item:', item.key, '| Name:', item.name, '| URL:', item.url)
    }
  } catch (err) {
    console.error('Storage list error:', err.message)
  }

  console.log('\n=== 5. CHECKING SUPABASE BUCKETS ===')
  try {
    const { data: buckets } = await supabase.storage.listBuckets()
    console.log('Buckets available:', buckets?.map(b => b.name))
    for (const b of (buckets || [])) {
      const { data: bFiles } = await supabase.storage.from(b.name).list('', { limit: 100 })
      console.log(`Bucket '${b.name}' root items count: ${bFiles?.length || 0}`)
      for (const f of (bFiles || [])) {
        console.log(`  File in '${b.name}':`, f.name)
      }
    }
  } catch (err) {
    console.error('List buckets error:', err.message)
  }
}

inspectExistingVideos().catch(console.error)
