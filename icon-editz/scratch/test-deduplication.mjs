import dotenv from 'dotenv'
import { storageService } from '../server/lib/storage/StorageService.js'

dotenv.config({ path: '.env' })

function normalizeUrl(url = '') {
  if (!url) return ''
  try {
    const u = new URL(url)
    u.search = ''
    u.hash = ''
    return u.toString().replace(/\/$/, '')
  } catch {
    return String(url).split('?')[0].split('#')[0].replace(/\/$/, '')
  }
}

function getBaseSlug(filenameOrPath = '') {
  let name = String(filenameOrPath).split('/').pop() || ''
  name = name.split('?')[0].split('#')[0]
  name = name.replace(/^[0-9]{10,14}-[a-f0-9]{6,12}-/i, '')
  name = name.replace(/(\.mp4|\.webm|\.mov|\.mkv|\.avi)?\.opt(\.mp4|\.webm|\.mov|\.mkv|\.avi)?$/i, '')
  name = name.replace(/\.(mp4|webm|mov|mkv|ogg|avi|jpeg|jpg|png|webp|gif|svg)$/i, '')
  return name.toLowerCase().trim()
}

async function testDeduplication() {
  const items = await storageService.list({ folder: '' })

  console.log(`Raw storage items count: ${items.length}`)

  const assetMap = new Map()

  for (const item of items) {
    const normUrl = normalizeUrl(item.url)
    const slug = getBaseSlug(item.name || item.key)
    const ext = (item.name || '').split('.').pop()?.toLowerCase() || 'mp4'
    const canonicalId = `storage:${slug}.${ext}`

    if (!assetMap.has(canonicalId)) {
      assetMap.set(canonicalId, {
        canonicalId,
        key: item.key,
        name: `${slug}.${ext}`,
        displayName: slug.replace(/-/g, ' ').toUpperCase(),
        size: item.size,
        url: item.url,
        variants: [item],
      })
    } else {
      const existing = assetMap.get(canonicalId)
      existing.variants.push(item)
      if (item.url.includes('.opt.') && !existing.url.includes('.opt.')) {
        existing.url = item.url
      }
      if (item.size > existing.size) {
        existing.size = item.size
      }
    }
  }

  const uniqueList = Array.from(assetMap.values())
  console.log(`\nUnique deduplicated assets count: ${uniqueList.length} (Removed ${items.length - uniqueList.length} duplicates/variants)`)

  console.log('\n--- DEDUPLICATED UNIQUE ASSETS ---')
  for (const u of uniqueList) {
    console.log(`Canonical ID: ${u.canonicalId} | Display Name: ${u.displayName} | Variants Merged: ${u.variants.length} | Primary URL: ${u.url}`)
  }
}

testDeduplication().catch(console.error)
