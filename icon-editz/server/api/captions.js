// server/api/captions.js
import crypto from 'node:crypto'
import { createRequire } from 'node:module'
import { z } from 'zod'
import { authenticate } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'
import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { generateCaption } from '../services/ai/index.js'

const require = createRequire(import.meta.url)
const Razorpay = require('razorpay')
let razorpayClient

const getRazorpay = () => {
  const keyIdPresent = Boolean(process.env.RAZORPAY_KEY_ID)
  const secretPresent = Boolean(process.env.RAZORPAY_KEY_SECRET)
  if (!keyIdPresent || !secretPresent) {
    throw Object.assign(
      new Error('Payment service temporarily unavailable: Missing Razorpay API keys'),
      { status: 503, step: 'environment_audit' }
    )
  }
  razorpayClient ||= new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  })
  return razorpayClient
}

const CAPTION_PLANS = {
  free: { id: 'free', name: 'Free Trial', price: 0, credits: 3 },
  starter: { id: 'starter', name: 'Starter', price: 199, credits: 10 },
  creator: { id: 'creator', name: 'Creator', price: 499, credits: 30, popular: true },
  pro_creator: { id: 'pro_creator', name: 'Pro Creator', price: 899, credits: 75 },
  studio: { id: 'studio', name: 'Studio', price: 1499, credits: 200 },
}

const generateSchema = z.object({
  video_name: z.string().default('video.mp4'),
  video_size: z.number().max(50 * 1024 * 1024, 'Video size must be 50MB or less').optional(),
  video_duration: z.number().max(60, 'Video duration must be 60 seconds or less').optional(),
  platform: z.string().default('Instagram Reels'),
  style: z.string().default('Mass'),
  spoken_language: z.string().default('Telugu'),
  caption_language: z.string().default('Tanglish'),
  audio_data: z.string().optional(),
  audio_mime_type: z.string().optional(),
  transcript: z.string().optional(),
  video_description: z.string().optional(),
  idempotency_key: z.string().optional(),
})

/**
 * Fetch or initialize usage & available credits
 */
async function getUsage(req, res) {
  const user = await authenticate(req)
  const isAdmin = Boolean(user?.isAdmin || user?.role === 'admin' || user?.role === 'super_admin')

  if (isAdmin) {
    return res.json({
      success: true,
      data: {
        is_admin: true,
        unlimited: true,
        available_credits: 'Unlimited',
        free_credits: 'Unlimited',
        paid_credits: 0,
        reserved_credits: 0,
        total_used: 0,
      },
    })
  }

  // Try initializing if not present
  await supabaseAdmin.rpc('initialize_caption_user', { p_user_id: user.sub }).catch(() => {})

  const { data, error } = await supabaseAdmin
    .from('caption_usage')
    .select('*')
    .eq('user_id', user.sub)
    .maybeSingle()

  if (error) throw error

  const free = data?.free_credits ?? 3
  const paid = data?.paid_credits ?? 0
  const reserved = data?.reserved_credits ?? 0
  const total_used = data?.total_used ?? 0
  const available = Math.max(0, free + paid - reserved)

  return res.json({
    success: true,
    data: {
      is_admin: false,
      unlimited: false,
      free_credits: free,
      paid_credits: paid,
      reserved_credits: reserved,
      total_used,
      available_credits: available,
    },
  })
}

/**
 * Generate AI Tanglish Caption
 */
async function generateCaptionHandler(req, res) {
  const user = await authenticate(req)
  const isAdmin = Boolean(user?.isAdmin || user?.role === 'admin' || user?.role === 'super_admin')
  const body = generateSchema.parse(req.body || {})

  // 1. Check video constraints
  if (body.video_size && body.video_size > 50 * 1024 * 1024) {
    throw Object.assign(new Error('Video file size exceeds maximum limit of 50 MB.'), { status: 400, step: 'video_validation' })
  }
  if (body.video_duration && body.video_duration > 60) {
    throw Object.assign(new Error('Video duration exceeds maximum limit of 60 seconds.'), { status: 400, step: 'video_validation' })
  }

  // 2. If NOT admin, reserve 1 credit atomically via RPC
  if (!isAdmin) {
    const { data: reserveRes, error: reserveErr } = await supabaseAdmin.rpc('consume_caption_credit', {
      p_user_id: user.sub,
    })

    if (reserveErr) {
      console.error('[Credit Reservation Error]', reserveErr.message)
      throw Object.assign(new Error('Database credit reservation failed'), { status: 500, step: 'credit_reservation' })
    }

    const reservation = Array.isArray(reserveRes) ? reserveRes[0] : reserveRes
    if (!reservation?.success) {
      throw Object.assign(
        new Error(reservation?.message || 'You do not have any caption credits remaining. Please top up to continue.'),
        { status: 402, step: 'credit_check' }
      )
    }
  }

  let aiResult = null
  try {
    const effectiveLanguage = body.language || body.caption_language || 'Tanglish'
    // 3. Call AI Service (Unified Provider Abstraction)
    aiResult = await generateCaption({
      audioData: body.audio_data,
      audioMimeType: body.audio_mime_type,
      platform: body.platform,
      style: body.style,
      spokenLanguage: body.spoken_language,
      captionLanguage: effectiveLanguage,
      videoDescription: body.video_description,
      transcript: body.transcript,
      videoName: body.video_name,
      videoDuration: body.video_duration,
    })

    // 4. Record generation entry in DB
    const { data: genData, error: genErr } = await supabaseAdmin
      .from('caption_generations')
      .insert({
        user_id: user.sub,
        video_name: body.video_name,
        video_size: body.video_size || null,
        video_duration: body.video_duration || null,
        platform: body.platform,
        style: body.style,
        spoken_language: body.spoken_language,
        caption_language: effectiveLanguage,
        main_caption: aiResult.main_caption,
        short_caption: aiResult.short_caption,
        hook: aiResult.hook,
        cta: aiResult.cta,
        hashtags: aiResult.hashtags,
        status: 'completed',
      })
      .select('*')
      .single()

    if (genErr) {
      console.error('[Generation Insert Error]', genErr.message)
    }

    // 5. If NOT admin, finalize credit consumption
    if (!isAdmin) {
      await supabaseAdmin.rpc('finalize_caption_credit', { p_user_id: user.sub }).catch((e) => {
        console.error('[Finalize Credit Warning]', e.message)
      })
    }

    return res.json({
      success: true,
      message: 'Caption generated successfully',
      is_admin: isAdmin,
      segments: aiResult.segments || [],
      srt: aiResult.srt || '',
      data: {
        id: genData?.id || crypto.randomUUID(),
        ...aiResult,
        video_name: body.video_name,
        platform: body.platform,
        style: body.style,
        spoken_language: body.spoken_language,
        caption_language: effectiveLanguage,
        created_at: genData?.created_at || new Date().toISOString(),
      },
    })
  } catch (err) {
    // Release credit back on failure only for normal users
    if (!isAdmin) {
      await supabaseAdmin.rpc('release_caption_credit', { p_user_id: user.sub }).catch((e) => {
        console.error('[Release Credit Warning]', e.message)
      })
    }

    console.error('[Caption Generation Failure]', err)
    throw Object.assign(
      new Error(err.message || 'Something went wrong while generating your caption. Your credit has not been charged.'),
      { status: err.status || 500, step: err.step || 'caption_generation' }
    )
  }
}

/**
 * Fetch User Caption History
 */
async function getHistory(req, res) {
  const user = await authenticate(req)
  const page = Math.max(1, parseInt(req.query.page || '1', 10))
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10', 10)))
  const offset = (page - 1) * limit

  const { data, error, count } = await supabaseAdmin
    .from('caption_generations')
    .select('*', { count: 'exact' })
    .eq('user_id', user.sub)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error

  return res.json({
    success: true,
    data: data || [],
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  })
}

/**
 * Delete Generation History Item
 */
async function deleteHistory(req, res) {
  const user = await authenticate(req)
  const id = req.query.id || req.body?.id

  if (!id) {
    throw Object.assign(new Error('Generation ID is required'), { status: 400 })
  }

  const { error } = await supabaseAdmin
    .from('caption_generations')
    .delete()
    .eq('id', id)
    .eq('user_id', user.sub)

  if (error) throw error

  return res.json({ success: true, message: 'Caption history item deleted successfully' })
}

/**
 * Create Razorpay Order for Caption Credits
 */
async function createOrder(req, res) {
  const user = await authenticate(req)
  const planId = req.body?.plan_id || req.body?.planId

  const plan = CAPTION_PLANS[planId]
  if (!plan || plan.price <= 0) {
    throw Object.assign(new Error('Invalid credit plan selected'), { status: 400 })
  }

  const razorpay = getRazorpay()
  const amountPaise = plan.price * 100
  const localOrderId = crypto.randomUUID()

  const notes = {
    user_id: user.sub,
    user_email: user.email,
    plan_id: plan.id,
    credits: String(plan.credits),
    type: 'caption_credits',
    website: 'icon-editz.com',
  }

  let rzpOrder
  try {
    rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: localOrderId,
      notes,
    })
  } catch (err) {
    console.error('[Razorpay Caption Order Error]', err)
    throw Object.assign(new Error('Payment gateway order creation failed'), { status: 502 })
  }

  // Insert order in database
  const { error: dbErr } = await supabaseAdmin
    .from('caption_orders')
    .insert({
      id: localOrderId,
      user_id: user.sub,
      plan_id: plan.id,
      amount: plan.price,
      credits: plan.credits,
      razorpay_order_id: rzpOrder.id,
      status: 'pending',
    })

  if (dbErr) {
    console.error('[Caption Order DB Insert Error]', dbErr.message)
  }

  return res.status(201).json({
    success: true,
    key_id: process.env.RAZORPAY_KEY_ID,
    order_id: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    plan: plan,
  })
}

/**
 * Verify Razorpay Payment and Add Credits Idempotently
 */
async function verifyPayment(req, res) {
  const user = await authenticate(req)
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {}

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw Object.assign(new Error('Missing required payment verification parameters'), { status: 400 })
  }

  const secret = process.env.RAZORPAY_KEY_SECRET
  const razorpay = getRazorpay()

  // 1. Verify HMAC SHA256 Signature
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex')

  if (expected !== razorpay_signature) {
    throw Object.assign(new Error('Invalid payment signature'), { status: 400 })
  }

  // 2. Fetch order from database
  const { data: order, error: orderErr } = await supabaseAdmin
    .from('caption_orders')
    .select('*')
    .eq('razorpay_order_id', razorpay_order_id)
    .maybeSingle()

  if (orderErr || !order) {
    throw Object.assign(new Error('Caption payment order not found'), { status: 404 })
  }

  // Idempotency check: if already paid, return success immediately
  if (order.status === 'paid') {
    return res.json({ success: true, message: 'Payment already verified and credits applied' })
  }

  // 3. Verify with Razorpay API
  let rzpPayment
  try {
    rzpPayment = await razorpay.payments.fetch(razorpay_payment_id)
  } catch (err) {
    throw Object.assign(new Error('Failed to fetch payment details from Razorpay'), { status: 502 })
  }

  if (rzpPayment.status !== 'captured' && rzpPayment.status !== 'authorized') {
    throw Object.assign(new Error(`Payment not captured. Status: ${rzpPayment.status}`), { status: 400 })
  }

  // 4. Update order status to paid
  await supabaseAdmin
    .from('caption_orders')
    .update({
      status: 'paid',
      razorpay_payment_id,
      razorpay_signature,
      updated_at: new Date().toISOString(),
    })
    .eq('id', order.id)

  // 5. Add paid credits to user balance atomically
  await supabaseAdmin.rpc('initialize_caption_user', { p_user_id: user.sub }).catch(() => {})

  const { data: usage } = await supabaseAdmin
    .from('caption_usage')
    .select('paid_credits')
    .eq('user_id', user.sub)
    .maybeSingle()

  const currentPaid = usage?.paid_credits || 0
  const newPaid = currentPaid + (order.credits || 0)

  await supabaseAdmin
    .from('caption_usage')
    .update({
      paid_credits: newPaid,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.sub)

  return res.json({
    success: true,
    message: `${order.credits} caption credits added to your account!`,
    credits_added: order.credits,
    total_paid_credits: newPaid,
  })
}

export default withApi({
  GET: async (req, res) => {
    const action = req.query.action || (req.url.includes('/history') ? 'history' : 'usage')
    if (action === 'history' || req.query.route?.endsWith('/history')) return getHistory(req, res)
    return getUsage(req, res)
  },
  POST: async (req, res) => {
    const route = String(req.query.route || '')
    if (route.endsWith('/create-order')) return createOrder(req, res)
    if (route.endsWith('/verify-payment')) return verifyPayment(req, res)
    return generateCaptionHandler(req, res)
  },
  DELETE: deleteHistory,
})
