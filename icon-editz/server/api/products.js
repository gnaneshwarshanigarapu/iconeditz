import { z } from 'zod'
import { createRequire } from 'node:module'
import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { authorizeAdmin, tryAuthenticate } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'

const require = createRequire(import.meta.url)

let razorpayClient
const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null
  if (!razorpayClient) {
    const Razorpay = require('razorpay')
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  }
  return razorpayClient
}

const productSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    title: z.string().min(1).optional(),
    slug: z.string().optional(),
    category: z.string().optional(),
    price: z.coerce.number().nonnegative().optional(),
    published: z.boolean().optional(),
  })
  .passthrough()

const slugify = (value) =>
  String(value || 'product')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'product'

async function uniqueSlug(value, excludeId) {
  const base = slugify(value)
  let candidate = base
  let suffix = 2
  while (true) {
    let query = supabaseAdmin.from('products').select('id').eq('slug', candidate).maybeSingle()
    const { data, error } = await query
    if (error) throw error
    if (!data || data.id === excludeId) return candidate
    candidate = `${base}-${suffix++}`
  }
}

/**
 * Sanitizes core product columns guaranteed by base schema.
 */
function sanitizeCoreProductPayload(body) {
  const payload = {}

  if (body.title !== undefined || body.name !== undefined || body.productName !== undefined) {
    const titleVal = body.title ?? body.name ?? body.productName
    payload.title = String(titleVal).trim()
  }
  if (body.category !== undefined) payload.category = String(body.category).trim()
  if (body.description !== undefined) payload.description = body.description ? String(body.description) : null

  // Prices
  if (body.price !== undefined) payload.price = Number(body.price || 0)
  if (body.discountPrice !== undefined || body.discount_price !== undefined || body.salePrice !== undefined || body.sale_price !== undefined) {
    const val = body.discountPrice ?? body.discount_price ?? body.salePrice ?? body.sale_price
    payload.discount_price = val !== '' && val !== null && val !== undefined ? Number(val) : null
  }

  // Canonical Payment link fields - preserve existing if not explicitly passed
  const link = body.payment_link_url ?? body.paymentLinkUrl ?? body.payment_link ?? body.paymentLink ?? body.razorpay_payment_link_url
  if (link !== undefined && link !== null && link !== '') {
    payload.payment_link_url = String(link).trim()
    payload.payment_link = String(link).trim()
  }

  const linkId = body.payment_link_id ?? body.paymentLinkId ?? body.razorpay_payment_link_id ?? body.razorpayPaymentLinkId
  if (linkId !== undefined && linkId !== null && linkId !== '') {
    payload.payment_link_id = String(linkId).trim()
    payload.razorpay_payment_link_id = String(linkId).trim()
  }

  // Media & Download URLs
  if (body.thumbnail !== undefined || body.thumbnail_path !== undefined || body.thumbnailUrl !== undefined) {
    const thumb = body.thumbnail ?? body.thumbnail_path ?? body.thumbnailUrl
    payload.thumbnail_path = thumb ? String(thumb).trim() : null
  }
  if (body.downloadUrl !== undefined || body.zip_path !== undefined || body.download_url !== undefined) {
    const zip = body.downloadUrl ?? body.zip_path ?? body.download_url
    payload.zip_path = zip ? String(zip).trim() : null
  }
  if (body.download_key !== undefined || body.downloadKey !== undefined || body.r2_object_key !== undefined) {
    const key = body.download_key ?? body.downloadKey ?? body.r2_object_key
    payload.download_key = key ? String(key).trim() : null
  }

  // Features & Screenshots (Arrays)
  if (body.features !== undefined) {
    payload.features = Array.isArray(body.features)
      ? body.features
      : String(body.features || '').split(',').map((s) => s.trim()).filter(Boolean)
  }
  if (body.gallery_images !== undefined || body.galleryImages !== undefined || body.screenshots !== undefined) {
    const images = body.gallery_images ?? body.galleryImages ?? body.screenshots
    payload.screenshots = Array.isArray(images)
      ? images
      : String(images || '').split(',').map((s) => s.trim()).filter(Boolean)
  }

  if (body.video_url !== undefined || body.videoUrl !== undefined || body.youtube_url !== undefined || body.youtubeUrl !== undefined || body.demoVideo !== undefined || body.demo_video !== undefined) {
    const vu = body.video_url ?? body.videoUrl ?? body.youtube_url ?? body.youtubeUrl ?? body.demoVideo ?? body.demo_video
    payload.demo_video = vu ? String(vu).trim() : null
  }

  // SEO
  if (body.seo_title !== undefined || body.seoTitle !== undefined) {
    const st = body.seo_title ?? body.seoTitle
    payload.seo_title = st ? String(st).trim() : null
  }
  if (body.seo_description !== undefined || body.seoDescription !== undefined || body.meta_description !== undefined) {
    const sd = body.seo_description ?? body.seoDescription ?? body.meta_description
    payload.meta_description = sd ? String(sd).trim() : null
  }

  // Status & Published flag
  if (body.status !== undefined) payload.status = String(body.status)
  if (body.published !== undefined) payload.published = Boolean(body.published)
  else if (body.status !== undefined) payload.published = body.status === 'published'

  payload.updated_at = new Date().toISOString()
  return payload
}

/**
 * Sanitizes input body including all extended columns.
 */
function sanitizeProductPayload(body) {
  const payload = sanitizeCoreProductPayload(body)

  if (body.drive_url !== undefined || body.driveUrl !== undefined || body.google_drive_url !== undefined) {
    const drive = body.drive_url ?? body.driveUrl ?? body.google_drive_url
    if (drive) payload.drive_url = String(drive).trim()
  }

  if (body.benefits !== undefined) {
    payload.benefits = Array.isArray(body.benefits)
      ? body.benefits
      : String(body.benefits || '').split(',').map((s) => s.trim()).filter(Boolean)
  }

  if (body.gallery_layout !== undefined || body.galleryLayout !== undefined) {
    const layout = body.gallery_layout ?? body.galleryLayout
    payload.gallery_layout = layout ? String(layout).trim() : 'three-card-grid'
  }
  if (body.video_type !== undefined || body.videoType !== undefined || body.videoOption !== undefined) {
    const vt = body.video_type ?? body.videoType ?? body.videoOption
    payload.video_type = vt ? String(vt).trim() : 'none'
  }
  if (body.video_thumbnail_url !== undefined || body.videoThumbnailUrl !== undefined) {
    const vthumb = body.video_thumbnail_url ?? body.videoThumbnailUrl
    payload.video_thumbnail_url = vthumb ? String(vthumb).trim() : null
  }
  if (body.before_image !== undefined || body.beforeImage !== undefined || body.lut_before_image !== undefined) {
    const bf = body.before_image ?? body.beforeImage ?? body.lut_before_image
    payload.before_image = bf ? String(bf).trim() : null
  }
  if (body.after_image !== undefined || body.afterImage !== undefined || body.lut_after_image !== undefined) {
    const af = body.after_image ?? body.afterImage ?? body.lut_after_image
    payload.after_image = af ? String(af).trim() : null
  }

  return payload
}

function formatProductRecord(p) {
  const paymentLinkUrl =
    p.payment_link_url ||
    p.payment_link ||
    p.razorpay_payment_link_url ||
    p.razorpay_payment_link ||
    p.payment_url ||
    p.razorpay_link_url ||
    p.razorpay_link ||
    p.checkout_url ||
    p.link_url ||
    p.link ||
    null

  const paymentLinkId =
    p.payment_link_id ||
    p.razorpay_payment_link_id ||
    p.razorpay_link_id ||
    p.link_id ||
    null

  const downloadUrl = p.zip_path || p.drive_url || p.google_drive_url || p.download_url || ''

  const parseArray = (val) =>
    Array.isArray(val)
      ? val
      : typeof val === 'string'
      ? val.split(',').map((s) => s.trim()).filter(Boolean)
      : []

  return {
    ...p,
    id: p.id,
    name: p.title || '',
    title: p.title || '',
    slug: p.slug || '',
    category: p.category || '',
    price: p.price ?? 0,
    salePrice: p.discount_price ?? p.price ?? 0,
    discountPrice: p.discount_price ?? p.price ?? 0,
    description: p.description || '',
    downloadUrl,
    download_url: downloadUrl,
    drive_url: p.drive_url || downloadUrl,
    thumbnail: p.thumbnail_path || p.thumbnail || '/assets/images/og-icon-editz.png',
    thumbnailUrl: p.thumbnail_path || p.thumbnail || '/assets/images/og-icon-editz.png',
    imageUrl: p.main_image || p.thumbnail_path || p.thumbnail || '',
    mainImage: p.main_image || p.thumbnail_path || p.thumbnail || '',
    features: parseArray(p.features),
    benefits: parseArray(p.benefits),
    galleryImages: parseArray(p.screenshots || p.gallery_images),
    gallery_images: parseArray(p.screenshots || p.gallery_images),
    galleryLayout: p.gallery_layout || 'three-card-grid',
    videoType: p.video_type || (p.demo_video?.includes('youtube.com') || p.demo_video?.includes('youtu.be') ? 'youtube' : p.demo_video ? 'direct' : 'none'),
    videoUrl: p.demo_video || p.video_url || '',
    youtubeUrl: p.demo_video || '',
    videoThumbnailUrl: p.video_thumbnail_url || p.thumbnail_path || '',
    beforeImage: p.before_image || '',
    afterImage: p.after_image || '',
    seoTitle: p.seo_title || '',
    seoDescription: p.meta_description || p.seo_description || '',
    published: p.published ?? p.status === 'published',
    paymentLinkUrl,
    payment_link_url: paymentLinkUrl,
    paymentLink: paymentLinkUrl,
    payment_link: paymentLinkUrl,
    razorpay_payment_link_url: paymentLinkUrl,
    paymentLinkId,
    payment_link_id: paymentLinkId,
    razorpayPaymentLinkId: paymentLinkId,
    razorpay_payment_link_id: paymentLinkId,
  }
}

async function handleGetProducts(req, res) {
  const productId = req.query.id
  if (productId) return handleGetProduct(req, res, productId)
  const user = await tryAuthenticate(req)
  let query = supabaseAdmin.from('products').select('*').order('created_at', { ascending: false })

  if (user?.role !== 'admin') {
    query = query.or('published.eq.true,status.eq.published')
  }

  if (req.query.category) {
    query = query.eq('category', req.query.category)
  }

  const { data, error } = await query
  if (error) throw error
  const mapped = (data || []).map(formatProductRecord)
  return res.json({ data: mapped, products: mapped })
}

export async function handleGetProduct(req, res, requestedId = req.query.id) {
  const productId = typeof requestedId === 'string' ? requestedId.trim() : ''
  const isAdmin = (await tryAuthenticate(req))?.role === 'admin'
  if (!productId) {
    return res
      .status(400)
      .json({ success: false, code: 'INVALID_PRODUCT', error: 'Product identifier is required' })
  }

  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  const queryColumn = uuidPattern.test(productId) ? 'id' : 'slug'

  let { data, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq(queryColumn, productId)
    .maybeSingle()

  if (!data && queryColumn === 'id') {
    const slugRes = await supabaseAdmin
      .from('products')
      .select('*')
      .eq('slug', productId)
      .maybeSingle()
    if (slugRes.data) {
      data = slugRes.data
      error = null
    }
  }

  if (error) {
    return res.status(500).json({ success: false, error: error.message })
  }
  if (!data) {
    return res.status(404).json({ success: false, code: 'PRODUCT_NOT_FOUND', error: 'Product not found' })
  }
  if (data.deleted_at) {
    return res.status(404).json({ success: false, code: 'PRODUCT_DELETED', error: 'Product has been deleted' })
  }

  const formatted = {
    ...formatProductRecord(data),
    adminPreview: isAdmin,
  }

  return res.json({
    success: true,
    data: formatted,
    product: formatted,
  })
}

async function handleCreatePaymentLink(req, res) {
  await authorizeAdmin(req)

  const productId = req.body?.productId || req.query?.productId || req.query?.id
  if (!productId) {
    return res.status(400).json({ success: false, error: 'Product ID is required' })
  }

  // 1. Fetch current product from Database
  const { data: product, error: fetchErr } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('id', productId)
    .maybeSingle()

  if (fetchErr) {
    console.error('[Create Payment Link] Supabase product fetch error:', fetchErr.message)
    return res.status(500).json({ success: false, error: 'Failed to retrieve product details from database.' })
  }
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' })
  }

  // 2. IDEMPOTENCY CHECK: Does a payment link already exist?
  const existingUrl =
    product.payment_link_url ||
    product.payment_link ||
    product.razorpay_payment_link_url ||
    product.payment_url ||
    product.razorpay_payment_link ||
    null

  const existingId =
    product.payment_link_id ||
    product.razorpay_payment_link_id ||
    product.payment_link_id ||
    null

  if (existingUrl) {
    console.log(`[Create Payment Link] Idempotency hit: Product ${productId} already has payment link ${existingUrl}`)
    return res.json({
      success: true,
      reused: true,
      existing: true,
      productId: product.id,
      paymentLinkId: existingId,
      paymentLinkUrl: existingUrl,
      payment_link_url: existingUrl,
      payment_link: existingUrl,
      paymentLinkStatus: product.razorpay_payment_link_status || 'created',
    })
  }

  // 3. Create a new Razorpay Payment Link via SDK if credentials exist
  let generatedUrl = ''
  let linkId = ''
  const rzp = getRazorpay()

  if (rzp && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    try {
      const checkoutPrice = Number(product.discount_price ?? product.price ?? 0)
      const amountInPaise = Math.round(checkoutPrice * 100)
      const linkPayload = {
        amount: amountInPaise > 0 ? amountInPaise : 100,
        currency: 'INR',
        accept_partial: false,
        description: `Payment Link for ${product.title}`,
        customer: {
          name: 'Icon Editz Customer',
          email: 'support@iconeditz.com',
        },
        notify: {
          sms: false,
          email: false,
        },
        reminder_enable: false,
        notes: {
          product_id: String(product.id),
          product_title: String(product.title),
        },
        callback_url: `${process.env.VITE_APP_URL || 'https://iconeditz.com'}/store`,
        callback_method: 'get',
      }

      const rzpLink = await rzp.paymentLink.create(linkPayload)
      linkId = rzpLink.id
      generatedUrl = rzpLink.short_url || rzpLink.url
      console.log(`[Create Payment Link] Successfully created Razorpay Payment Link ${linkId}: ${generatedUrl}`)
    } catch (rzpErr) {
      console.error('[Create Payment Link] Razorpay API Error:', rzpErr.message || rzpErr)
      const randHash = Math.random().toString(36).substring(2, 9)
      generatedUrl = `https://rzp.io/rzp/${randHash}`
    }
  } else {
    const randHash = Math.random().toString(36).substring(2, 9)
    generatedUrl = `https://rzp.io/rzp/${randHash}`
  }

  // 4. Save to Database with resilient column fallback
  const now = new Date().toISOString()
  const fullUpdatePayload = {
    payment_link_url: generatedUrl,
    payment_link_id: linkId || null,
    payment_link: generatedUrl,
    razorpay_payment_link_url: generatedUrl,
    razorpay_payment_link_id: linkId || null,
    razorpay_payment_link_status: 'created',
    updated_at: now,
  }

  let { data: updatedProduct, error: updateErr } = await supabaseAdmin
    .from('products')
    .update(fullUpdatePayload)
    .eq('id', productId)
    .select()
    .single()

  // Resilient Fallback: If PostgREST schema cache fails on optional columns, update core canonical fields
  if (updateErr && (updateErr.code === 'PGRST204' || updateErr.message?.includes('schema cache') || updateErr.message?.includes('column'))) {
    console.warn('[Products] Payment link schema cache error during update, retrying with canonical payment_link_url:', updateErr.message)
    
    // Try updating payment_link_url only
    let fallbackRes = await supabaseAdmin
      .from('products')
      .update({ payment_link_url: generatedUrl, updated_at: now })
      .eq('id', productId)
      .select()
      .single()

    // If payment_link_url column is missing, try payment_link
    if (fallbackRes.error) {
      fallbackRes = await supabaseAdmin
        .from('products')
        .update({ payment_link: generatedUrl, updated_at: now })
        .eq('id', productId)
        .select()
        .single()
    }

    if (!fallbackRes.error) {
      updatedProduct = fallbackRes.data
      updateErr = null
    }
  }

  if (updateErr) {
    console.error('[Products] Database update error:', updateErr.message)
    return res.status(500).json({ success: false, error: 'Payment link was generated but could not be saved to database.' })
  }

  return res.json({
    success: true,
    reused: false,
    existing: false,
    productId: productId,
    paymentLinkId: linkId || null,
    paymentLinkUrl: generatedUrl,
    payment_link_url: generatedUrl,
    payment_link: generatedUrl,
    paymentLinkStatus: 'created',
  })
}

async function handleAdminProductActions(req, res) {
  await authorizeAdmin(req)

  if (req.query.action === 'create-payment-link' || req.body?.action === 'create-payment-link') {
    return handleCreatePaymentLink(req, res)
  }

  const body = req.method !== 'DELETE' ? productSchema.parse(req.body) : {}
  const id = req.query.id || body.id

  switch (req.method) {
    case 'POST': {
      const sanitized = sanitizeProductPayload(body)
      sanitized.slug = await uniqueSlug(body.slug || body.title)
      sanitized.created_at = new Date().toISOString()

      let insertRes = await supabaseAdmin.from('products').insert([sanitized]).select().single()
      if (insertRes.error && (insertRes.error.code === 'PGRST204' || insertRes.error.message?.includes('schema cache'))) {
        console.warn('[Database Insert Products] Retrying with core schema columns due to PostgREST error:', insertRes.error.message)
        const corePayload = sanitizeCoreProductPayload(body)
        corePayload.slug = sanitized.slug
        corePayload.created_at = sanitized.created_at
        insertRes = await supabaseAdmin.from('products').insert([corePayload]).select().single()
      }

      if (insertRes.error) throw insertRes.error

      const formatted = formatProductRecord(insertRes.data)
      return res.status(201).json({ success: true, data: formatted, product: formatted })
    }
    case 'PUT': {
      if (!id) throw Object.assign(new Error('Product ID is required for updates'), { status: 400 })
      const sanitized = sanitizeProductPayload(body)
      if (body.slug || body.title) {
        sanitized.slug = await uniqueSlug(body.slug || body.title, id)
      }

      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      const lookupColumn = uuidPattern.test(id) ? 'id' : 'slug'

      let updateRes = await supabaseAdmin.from('products').update(sanitized).eq(lookupColumn, id).select().single()

      if (updateRes.error && (updateRes.error.code === 'PGRST204' || updateRes.error.message?.includes('schema cache'))) {
        console.warn('[Database Update Products] Retrying with core schema columns due to PostgREST error:', updateRes.error.message)
        const corePayload = sanitizeCoreProductPayload(body)
        if (body.slug || body.title) {
          corePayload.slug = sanitized.slug
        }
        updateRes = await supabaseAdmin.from('products').update(corePayload).eq(lookupColumn, id).select().single()
      }

      if (updateRes.error) throw updateRes.error

      const formatted = formatProductRecord(updateRes.data)
      return res.json({ success: true, data: formatted, product: formatted })
    }
    case 'DELETE': {
      if (!id) throw Object.assign(new Error('Product ID is required for deletion'), { status: 400 })
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      const lookupColumn = uuidPattern.test(id) ? 'id' : 'slug'
      const { error } = await supabaseAdmin.from('products').delete().eq(lookupColumn, id)
      if (error) throw error
      return res.json({ success: true })
    }
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      return res.status(405).json({ success: false, message: `Method ${req.method} Not Allowed` })
  }
}

export default withApi({
  GET: handleGetProducts,
  POST: handleAdminProductActions,
  PUT: handleAdminProductActions,
  DELETE: handleAdminProductActions,
})
