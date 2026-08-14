import multer from 'multer'
import { storageService } from '../lib/storage/StorageService.js'
import { authorizeAdmin } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'
import { supabaseAdmin } from '../lib/supabaseAdmin.js'

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-matroska',
  'video/ogg',
  'video/avi',
  'video/mpeg',
  'video/3gpp',
  'application/zip',
  'application/pdf',
]

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype) || file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only images, videos, PDFs, and zip files are allowed.'), false)
    }
  },
})

export const config = { api: { bodyParser: false } }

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
  name = name.replace(/\.(mp4|webm|mov|mkv|ogg|avi|jpeg|jpg|png|webp|gif|svg|zip|pdf|rar|7z)$/i, '')
  return name.toLowerCase().trim()
}

function detectMediaType(nameOrUrl = '', mimeType = '') {
  const str = String(nameOrUrl || '').toLowerCase()
  const mime = String(mimeType || '').toLowerCase()

  if (
    mime.startsWith('video/') ||
    /\.(mp4|webm|mov|mkv|ogg|avi|mpeg|mpg|3gp)$/i.test(str)
  ) {
    return 'video'
  }

  if (
    mime.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(str)
  ) {
    return 'image'
  }

  if (
    mime.includes('pdf') ||
    mime.includes('zip') ||
    /\.(pdf|zip|rar|7z)$/i.test(str)
  ) {
    return 'document'
  }

  return 'other'
}

function deduplicateMediaAssets(rawAssets = []) {
  const assetMap = new Map()

  for (const item of rawAssets) {
    if (!item) continue
    const url = item.url || item.key || ''
    if (!url) continue

    const normUrl = normalizeUrl(url)
    const type = item.type || detectMediaType(item.name || url, item.mimeType)
    const slug = getBaseSlug(item.name || item.key || url)
    const ext = (item.name || url).split('?')[0].split('.').pop()?.toLowerCase() || ''

    const canonicalId = slug ? `${type}:${slug}` : `url:${normUrl}`

    if (!assetMap.has(canonicalId)) {
      const cleanTitle = slug
        ? slug.replace(/[-_]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
        : (item.name || 'Untitled')

      assetMap.set(canonicalId, {
        id: canonicalId,
        canonicalId,
        key: item.key || normUrl,
        name: item.name || `${slug}.${ext}`,
        displayName: cleanTitle,
        url: normUrl,
        type,
        mimeType: item.mimeType || (type === 'video' ? `video/${ext}` : type === 'image' ? `image/${ext}` : 'application/octet-stream'),
        extension: ext,
        size: item.size || 0,
        storageProvider: item.storageProvider || (process.env.STORAGE_PROVIDER === 'r2' ? 'Cloudflare R2' : 'Supabase Storage'),
        storagePath: item.storagePath || item.key || normUrl,
        updatedAt: item.updatedAt || new Date().toISOString(),
        createdAt: item.createdAt || new Date().toISOString(),
        variantsCount: 1,
      })
    } else {
      const existing = assetMap.get(canonicalId)
      existing.variantsCount = (existing.variantsCount || 1) + 1

      if (item.size && (!existing.size || item.size > existing.size)) {
        existing.size = item.size
      }
      if (normUrl.includes('.opt.') && !existing.url.includes('.opt.')) {
        existing.url = normUrl
      }
    }
  }

  return Array.from(assetMap.values())
}

export default withApi(['POST', 'DELETE', 'GET'], async (req, res) => {
  if (req.method === 'GET') {
    try {
      // 1. Fetch storage items recursively
      const storageItems = await storageService.list({ folder: '' }).catch(() => [])

      // 2. Fetch media/video references from CMS tables (page_content, products, projects)
      const cmsUrls = new Set()

      let pages = []
      let products = []
      let projects = []

      try {
        const { data } = await supabaseAdmin.from('page_content').select('content_json')
        pages = data || []
      } catch {}

      try {
        const { data } = await supabaseAdmin.from('products').select('demo_video, video_thumbnail_url, thumbnail_path')
        products = data || []
      } catch {}

      try {
        const { data } = await supabaseAdmin.from('projects').select('video_url, thumbnail')
        projects = data || []
      } catch {}

      for (const p of pages || []) {
        const str = JSON.stringify(p.content_json || {})
        const matches = str.match(/https?:\/\/[^"\s]+\.(mp4|webm|mov|mkv|ogg|avi|jpg|jpeg|png|webp|gif|svg|zip|pdf)/gi)
        if (matches) {
          matches.forEach((url) => cmsUrls.add(url))
        }
      }

      for (const prod of products || []) {
        if (prod.demo_video) cmsUrls.add(prod.demo_video)
        if (prod.video_thumbnail_url) cmsUrls.add(prod.video_thumbnail_url)
        if (prod.thumbnail_path) cmsUrls.add(prod.thumbnail_path)
      }

      for (const proj of projects || []) {
        if (proj.video_url) cmsUrls.add(proj.video_url)
        if (proj.thumbnail) cmsUrls.add(proj.thumbnail)
      }

      // 3. Raw items collection
      const rawList = []

      for (const item of storageItems) {
        if (!item.url) continue
        rawList.push({
          key: item.key,
          name: item.name,
          url: item.url,
          size: item.size,
          updatedAt: item.updatedAt,
          storageProvider: process.env.STORAGE_PROVIDER === 'r2' ? 'Cloudflare R2' : 'Supabase Storage',
        })
      }

      for (const url of Array.from(cmsUrls)) {
        rawList.push({
          key: url,
          name: url.split('/').pop() || 'cms-media',
          url,
          size: 0,
          storageProvider: 'CMS Media Reference',
        })
      }

      // 4. Deduplicate using canonical ID strategy
      const deduplicatedList = deduplicateMediaAssets(rawList)

      return res.status(200).json({ success: true, data: deduplicatedList })
    } catch (err) {
      console.error('[GET /api/uploads] Error retrieving media library:', err.message)
      throw Object.assign(new Error(`Failed to load media library: ${err.message}`), { status: 500 })
    }
  }

  await authorizeAdmin(req)

  if (req.method === 'DELETE') {
    const key = req.body?.key || req.query.key
    if (!key) {
      return res.status(400).json({ success: false, message: 'Key parameter is required for deletion' })
    }
    await storageService.delete({ key })
    return res.status(200).json({ success: true, message: 'File deleted successfully' })
  }

  await new Promise((resolve, reject) => {
    upload.single('file')(req, res, (error) => {
      if (error) {
        if (error instanceof multer.MulterError) {
          return reject(Object.assign(new Error(error.message), { status: 400 }))
        }
        return reject(Object.assign(error, { status: 400 }))
      }
      resolve()
    })
  })

  if (!req.file) {
    throw Object.assign(new Error('File is required'), { status: 400 })
  }

  const isVideo = req.file.mimetype.startsWith('video/')
  const folder = req.body?.folder || (isVideo ? 'uploads/videos' : 'uploads')
  const uploadResult = await storageService.upload({ file: req.file, folder })

  const ext = uploadResult.name.split('.').pop()?.toLowerCase() || ''
  const payload = {
    id: uploadResult.key,
    key: uploadResult.key,
    r2_object_key: uploadResult.key,
    url: uploadResult.url,
    name: uploadResult.name,
    original_filename: uploadResult.name,
    size: uploadResult.size,
    file_size: uploadResult.size,
    type: isVideo ? 'video' : detectMediaType(uploadResult.name, uploadResult.type),
    content_type: uploadResult.type,
    mimeType: uploadResult.type,
    extension: ext,
    storage_provider: process.env.STORAGE_PROVIDER === 'r2' ? 'Cloudflare R2' : 'Supabase Storage',
    storageProvider: process.env.STORAGE_PROVIDER === 'r2' ? 'Cloudflare R2' : 'Supabase Storage',
  }

  console.log('[Media Upload Success]', {
    key: payload.key,
    url: payload.url,
    name: payload.name,
    size: payload.size,
    type: payload.type,
  })

  return res.status(201).json({ success: true, data: payload })
})
