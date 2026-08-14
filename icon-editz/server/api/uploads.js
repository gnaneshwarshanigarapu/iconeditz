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

function getCleanFileName(urlOrPath) {
  if (!urlOrPath) return 'unnamed-file'
  try {
    const u = new URL(urlOrPath)
    return u.pathname.split('/').pop() || 'unnamed-file'
  } catch {
    return String(urlOrPath).split('/').pop() || 'unnamed-file'
  }
}

export default withApi(['POST', 'DELETE', 'GET'], async (req, res) => {
  if (req.method === 'GET') {
    try {
      // 1. Fetch storage items recursively from storage service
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

      // Extract URLs from page_content
      for (const p of pages || []) {
        const str = JSON.stringify(p.content_json || {})
        const matches = str.match(/https?:\/\/[^"\s]+\.(mp4|webm|mov|mkv|ogg|avi|jpg|jpeg|png|webp|gif|svg|zip|pdf)/gi)
        if (matches) {
          matches.forEach((url) => cmsUrls.add(url))
        }
      }

      // Extract URLs from products
      for (const prod of products || []) {
        if (prod.demo_video) cmsUrls.add(prod.demo_video)
        if (prod.video_thumbnail_url) cmsUrls.add(prod.video_thumbnail_url)
        if (prod.thumbnail_path) cmsUrls.add(prod.thumbnail_path)
      }

      // Extract URLs from projects
      for (const proj of projects || []) {
        if (proj.video_url) cmsUrls.add(proj.video_url)
        if (proj.thumbnail) cmsUrls.add(proj.thumbnail)
      }

      // 3. Consolidate & normalize assets
      const urlMap = new Map()

      // Add storage items
      for (const item of storageItems) {
        const url = item.url
        if (!url) continue
        const filename = item.name || getCleanFileName(url)
        const type = detectMediaType(filename, item.type)
        const ext = filename.split('.').pop()?.toLowerCase() || ''

        urlMap.set(url, {
          id: item.key || url,
          key: item.key || url,
          name: filename,
          url,
          type,
          mimeType: item.type || (type === 'video' ? `video/${ext}` : type === 'image' ? `image/${ext}` : 'application/octet-stream'),
          extension: ext,
          size: item.size || 0,
          storageProvider: process.env.STORAGE_PROVIDER === 'r2' ? 'Cloudflare R2' : 'Supabase Storage',
          storagePath: item.key,
          updatedAt: item.updatedAt || new Date().toISOString(),
          createdAt: item.updatedAt || new Date().toISOString(),
        })
      }

      // Add CMS-referenced URLs if not already in storage list
      for (const url of Array.from(cmsUrls)) {
        if (!url || urlMap.has(url)) continue
        const filename = getCleanFileName(url)
        const type = detectMediaType(filename)
        const ext = filename.split('.').pop()?.toLowerCase() || ''

        urlMap.set(url, {
          id: url,
          key: url,
          name: filename,
          url,
          type,
          mimeType: type === 'video' ? `video/${ext}` : type === 'image' ? `image/${ext}` : 'application/octet-stream',
          extension: ext,
          size: 0,
          storageProvider: 'CMS Media Reference',
          storagePath: url,
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        })
      }

      const normalizedList = Array.from(urlMap.values())
      return res.status(200).json({ success: true, data: normalizedList })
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
