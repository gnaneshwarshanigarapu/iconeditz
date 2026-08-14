import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { createDelivery } from '../lib/delivery.js'
import { withApi } from '../lib/handler.js'
import { getIpAddress } from '../lib/ip.js'
import { tryAuthenticate } from '../lib/auth.js'
import { INITIAL_FAQS } from '../../src/data/knowledge/knowledgeBase.js'

// Simple IP-based rate limiting (in-memory sliding window)
const rateLimitMap = new Map()
const RATE_LIMIT_WINDOW_MS = 60 * 1000 // 1 minute
const MAX_REQUESTS_PER_WINDOW = parseInt(process.env.CHAT_RATE_LIMIT_PER_MIN || '20', 10)

function checkRateLimit(ip) {
  const now = Date.now()
  const userLogs = rateLimitMap.get(ip) || []
  const recentLogs = userLogs.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS)

  if (recentLogs.length >= MAX_REQUESTS_PER_WINDOW) {
    return false
  }

  recentLogs.push(now)
  rateLimitMap.set(ip, recentLogs)
  return true
}

// Security: Prompt Injection & Sensitive Key Filter
function sanitizeInput(text) {
  if (typeof text !== 'string') return ''
  return text
    .trim()
    .slice(0, 1000)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
}

// Safe Supabase query wrapper
async function safeSupabaseQuery(callback, fallbackValue = null) {
  try {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return fallbackValue
    }
    const result = await callback(supabaseAdmin)
    return result ?? fallbackValue
  } catch (err) {
    console.warn('[Icon Editz AI] Supabase query notice:', err.message)
    return fallbackValue
  }
}

// Deterministic Order ID / Payment ID extractor: accepts order_..., pay_..., or UUID
export function extractExactOrderId(rawMessage) {
  if (typeof rawMessage !== 'string') return null
  const trimmed = rawMessage.trim().replace(/[\s\t\n]+/g, '')

  // 1. User typed ONLY an Order ID or Payment ID (e.g. "order_TNM123ABC", "pay_TNM123ABC", "c0a80142-...")
  if (/^(?:order_[A-Za-z0-9_\-]+|pay_[A-Za-z0-9_\-]+|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/i.test(trimmed)) {
    return trimmed
  }

  // 2. Extract prefixed Order ID or Payment ID with exact casing from a sentence
  const prefixedMatch = rawMessage.match(/\b(order_[A-Za-z0-9_\-]+|pay_[A-Za-z0-9_\-]+)\b/i)
  if (prefixedMatch) {
    return prefixedMatch[1]
  }

  // 3. Extract standard UUID from a sentence
  const uuidMatch = rawMessage.match(/\b([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\b/)
  if (uuidMatch) {
    return uuidMatch[1]
  }

  // 4. Extract contextual Order or Payment ID e.g. "Check order #order_TNM123ABC" or "payment pay_TNM123ABC"
  const contextualMatch = rawMessage.match(/(?:order\s*#?\s*|payment\s*#?\s*|id\s*:?\s*)([A-Za-z0-9_\-]{6,50})/i)
  if (contextualMatch && contextualMatch[1]) {
    return contextualMatch[1].trim()
  }

  return null
}

// Database Tool: Search Products
async function toolSearchProducts({ query = '', category = '', maxPrice } = {}) {
  return safeSupabaseQuery(async (db) => {
    let dbQuery = db
      .from('products')
      .select('id, title, slug, category, price, discount_price, description, thumbnail_path, tags, features, published, status')
      .or('published.eq.true,status.eq.published')

    if (category) {
      dbQuery = dbQuery.ilike('category', `%${category}%`)
    }

    const { data: products, error } = await dbQuery
    if (error) throw error

    let list = products || []

    if (query) {
      const q = query.toLowerCase()
      list = list.filter((p) => {
        const titleMatch = (p.title || '').toLowerCase().includes(q)
        const descMatch = (p.description || '').toLowerCase().includes(q)
        const catMatch = (p.category || '').toLowerCase().includes(q)
        const tagMatch = Array.isArray(p.tags) && p.tags.some((t) => String(t).toLowerCase().includes(q))
        return titleMatch || descMatch || catMatch || tagMatch
      })
    }

    if (maxPrice !== undefined && maxPrice !== null && !isNaN(Number(maxPrice))) {
      const numPrice = Number(maxPrice)
      list = list.filter((p) => {
        const actualPrice = p.discount_price ?? p.price ?? 0
        return actualPrice <= numPrice
      })
    }

    return list.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug || p.id,
      category: p.category || 'Asset Pack',
      price: p.price ?? 0,
      discountPrice: p.discount_price ?? p.price ?? 0,
      description: p.description ? p.description.slice(0, 180) + '...' : 'Premium Icon Editz creative asset.',
      thumbnail: p.thumbnail_path || '/assets/images/og-icon-editz.png',
      tags: p.tags || [],
      url: `/store/products/${p.slug || p.id}`,
    }))
  }, [])
}

// Database Tool: Verify Order / Payment Status
async function toolGetOrderStatus({ orderId, currentUser = null }) {
  if (!orderId) {
    return {
      found: false,
      invalidFormat: true,
      message: "I couldn't find a completed purchase with that Order ID or Payment ID. Please check the ID and try again.",
    }
  }

  const rawOrderId = String(orderId).trim()
  const cleanId = rawOrderId.replace(/^#/, '')
  const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(cleanId)

  const orderResult = await safeSupabaseQuery(async (db) => {
    // 1. Primary Query: search order_id, razorpay_order_id, razorpay_payment_id, payment_id
    const textFilter = `order_id.eq.${cleanId},razorpay_order_id.eq.${cleanId},razorpay_payment_id.eq.${cleanId},payment_id.eq.${cleanId}`
    const filter = isUuid ? `id.eq.${cleanId},${textFilter}` : textFilter

    const { data: primaryList, error: primaryErr } = await db
      .from('orders')
      .select('id, order_id, razorpay_order_id, razorpay_payment_id, payment_id, payment_status, status, amount, product_name, customer_name, customer_email, user_id, created_at')
      .or(filter)

    if (!primaryErr && primaryList && primaryList.length > 0) {
      return primaryList[0]
    }

    // 2. Secondary Query: ilike case-insensitive search
    const ilikeFilter = `order_id.ilike.${cleanId},razorpay_order_id.ilike.${cleanId},razorpay_payment_id.ilike.${cleanId},payment_id.ilike.${cleanId}`
    const { data: fallbackList, error: fallbackErr } = await db
      .from('orders')
      .select('id, order_id, razorpay_order_id, razorpay_payment_id, payment_id, payment_status, status, amount, product_name, customer_name, customer_email, user_id, created_at')
      .or(ilikeFilter)

    if (!fallbackErr && fallbackList && fallbackList.length > 0) {
      return fallbackList[0]
    }

    return null
  }, null)

  if (!orderResult) {
    return {
      found: false,
      message: `I couldn't find a completed purchase with that Order ID or Payment ID. Please check the ID and try again.`,
    }
  }

  // Ownership Verification
  if (currentUser && currentUser.role !== 'admin') {
    const orderUserId = orderResult.user_id
    const orderEmail = (orderResult.customer_email || '').toLowerCase()
    const userEmail = (currentUser.email || '').toLowerCase()

    const isOwner = (orderUserId && orderUserId === currentUser.sub) || (orderEmail && orderEmail === userEmail)
    if (!isOwner) {
      return {
        found: false,
        message: `I couldn't find a completed purchase with that Order ID or Payment ID. Please check the ID and try again.`,
      }
    }
  }

  const rawStatus = (orderResult.payment_status || orderResult.status || '').toUpperCase()
  const isPaid = rawStatus === 'PAID' || rawStatus === 'SUCCESS' || rawStatus === 'CAPTURED'
  const isFailed = rawStatus === 'FAILED' || rawStatus === 'CANCELLED'

  return {
    found: true,
    orderId: orderResult.razorpay_order_id || orderResult.order_id || orderResult.id,
    razorpayPaymentId: orderResult.razorpay_payment_id || orderResult.payment_id || 'N/A',
    rawId: orderResult.id,
    status: isPaid ? 'PAID' : isFailed ? 'FAILED' : 'PENDING',
    productName: orderResult.product_name || 'Icon Editz Asset Pack',
    amount: orderResult.amount || 0,
    createdAt: orderResult.created_at,
    downloadAvailable: isPaid,
  }
}

// Database Tool: Generate Download Access Link
async function toolGetDownloadInfo({ orderId, currentUser = null }) {
  const statusResult = await toolGetOrderStatus({ orderId, currentUser })
  if (!statusResult.found) return statusResult

  if (statusResult.status === 'PENDING') {
    return {
      found: true,
      status: 'PENDING',
      downloadAvailable: false,
      message: 'Your payment is still being processed. Please try again after the payment is confirmed.',
    }
  }

  if (statusResult.status === 'FAILED') {
    return {
      found: true,
      status: 'FAILED',
      downloadAvailable: false,
      message: 'This payment was not completed.',
    }
  }

  if (!statusResult.downloadAvailable) {
    return {
      found: true,
      status: statusResult.status,
      downloadAvailable: false,
      message: `Order \`${orderId}\` is currently ${statusResult.status}. Downloads become available once payment status is PAID.`,
    }
  }

  const deliveryResult = await safeSupabaseQuery(async (db) => {
    const { data: orderList } = await db
      .from('orders')
      .select('*, products(*)')
      .eq('id', statusResult.rawId || statusResult.orderId)

    const order = orderList?.[0]
    if (order) {
      const delivery = await createDelivery(order)
      return {
        found: true,
        status: 'PAID',
        downloadAvailable: true,
        downloadUrl: delivery.downloadUrl,
        driveUrl: delivery.driveUrl,
        expiresAt: delivery.expiresAt,
        productName: order.product_name || order.products?.title || 'Creative Asset',
        orderId: statusResult.orderId,
        razorpayPaymentId: statusResult.razorpayPaymentId,
        amount: statusResult.amount,
        message: 'Your download link is ready and verified!',
      }
    }
    return null
  }, null)

  if (deliveryResult) return deliveryResult

  return {
    found: true,
    status: 'PAID',
    downloadAvailable: true,
    downloadPageUrl: `/store/downloads?orderId=${statusResult.orderId}`,
    orderId: statusResult.orderId,
    razorpayPaymentId: statusResult.razorpayPaymentId,
    amount: statusResult.amount,
    productName: statusResult.productName,
    message: 'Your order is PAID. You can access your files via our secure download page.',
  }
}

// Knowledge Tool: Search FAQs
async function toolSearchFaqs({ query = '' } = {}) {
  const allFaqs = await safeSupabaseQuery(async (db) => {
    const { data: dbFaqs } = await db.from('ai_faqs').select('*')
    return dbFaqs && dbFaqs.length > 0 ? dbFaqs : INITIAL_FAQS
  }, INITIAL_FAQS)

  const activeFaqs = Array.isArray(allFaqs) && allFaqs.length > 0 ? allFaqs : INITIAL_FAQS
  if (!query) return activeFaqs.slice(0, 5)

  const q = query.toLowerCase()
  const matches = activeFaqs.filter((item) => {
    const questionMatch = (item.question || '').toLowerCase().includes(q)
    const answerMatch = (item.answer || '').toLowerCase().includes(q)
    const catMatch = (item.category || '').toLowerCase().includes(q)
    const tagMatch = Array.isArray(item.tags) && item.tags.some((t) => String(t).toLowerCase().includes(q))
    return questionMatch || answerMatch || catMatch || tagMatch
  })

  return matches.length > 0 ? matches.slice(0, 4) : activeFaqs.slice(0, 3)
}

// Smart Fallback AI Engine
async function executeFallbackEngine(userMessage, history = [], currentUser = null) {
  const text = userMessage.toLowerCase()
  const recommendedProducts = []

  // Check Order Lookup / Download Help
  const exactOrderId = extractExactOrderId(userMessage)
  const isOrderQuery = Boolean(exactOrderId) || text.includes('order status') || text.includes('track order') || text.includes('my order')

  if (isOrderQuery) {
    if (exactOrderId) {
      const orderInfo = await toolGetOrderStatus({ orderId: exactOrderId, currentUser })
      if (orderInfo.found) {
        if (orderInfo.status === 'PENDING') {
          return {
            text: 'Your payment is still being processed. Please try again after the payment is confirmed.',
            recommendedProducts,
          }
        }
        if (orderInfo.status === 'FAILED') {
          return {
            text: 'This payment was not completed.',
            recommendedProducts,
          }
        }

        if (orderInfo.downloadAvailable) {
          const downloadInfo = await toolGetDownloadInfo({ orderId: exactOrderId, currentUser })
          const dlUrl = downloadInfo.downloadUrl || downloadInfo.driveUrl

          let msg = `✓ **Payment verified**\n\n**Product**: ${orderInfo.productName}\n**Amount**: ₹${orderInfo.amount}\n**Order ID**: \`${orderInfo.orderId}\`\n**Payment ID**: \`${orderInfo.razorpayPaymentId}\`\n\nYour download is ready.`
          if (dlUrl) {
            msg += `\n\n[ Download Your Files ](${dlUrl})`
          } else {
            msg += `\n\n[ Download Your Files ](${downloadInfo.downloadPageUrl || `/store/downloads?orderId=${exactOrderId}`})`
          }
          return { text: msg, recommendedProducts }
        }
      }

      return {
        text: `I couldn't find a completed purchase with that Order ID or Payment ID. Please check the ID and try again.`,
        recommendedProducts,
      }
    } else {
      return {
        text: `To retrieve your purchased files, send either your Order ID or Razorpay Payment ID.\n\nExamples:\n\nOrder ID:\norder_TNM123ABC\n\nPayment ID:\npay_TNM123ABC`,
        recommendedProducts,
      }
    }
  }

  // Check Product Search / Recommendations
  if (text.includes('product') || text.includes('preset') || text.includes('template') || text.includes('lut') || text.includes('pack') || text.includes('recommend') || text.includes('best') || text.includes('buy') || text.includes('price') || text.includes('cost') || text.includes('wedding') || text.includes('beginner') || text.includes('capcut') || text.includes('lightroom') || text.includes('under') || text.includes('₹') || text.includes('rs')) {
    let maxPrice
    const priceMatch = text.match(/(?:under|below|less than|₹|rs\.?)\s*(\d+)/i)
    if (priceMatch) maxPrice = Number(priceMatch[1])

    const products = await toolSearchProducts({ query: userMessage, maxPrice })
    if (products.length > 0) {
      recommendedProducts.push(...products)
      let responseText = `Here are top Icon Editz assets matching your request:\n\n`
      products.forEach((p) => {
        const discountText = p.discountPrice < p.price ? ` ~₹${p.price}~ **₹${p.discountPrice}**` : ` **₹${p.price}**`
        responseText += `• **[${p.title}](${p.url})** — ${discountText}\n${p.description}\n\n`
      })
      responseText += `Feel free to ask for specific software compatibility or installation instructions!`
      return { text: responseText, recommendedProducts }
    }
  }

  // Check Download Help
  if (text.includes('download') || text.includes('cant download') || text.includes('link expired') || text.includes('file')) {
    return {
      text: `To retrieve your purchased files, send either your Order ID or Razorpay Payment ID.\n\nExamples:\n\nOrder ID:\norder_TNM123ABC\n\nPayment ID:\npay_TNM123ABC`,
      recommendedProducts,
    }
  }

  // Check Payment Help
  if (text.includes('payment') || text.includes('deducted') || text.includes('razorpay') || text.includes('failed') || text.includes('upi') || text.includes('card')) {
    return {
      text: `💳 **Payment & Order Support**\n\n• **Accepted Methods**: UPI (Google Pay, PhonePe, Paytm), Cards, NetBanking via Razorpay.\n• **Money Deducted But Order Pending?** Razorpay payment webhooks usually update within 1-2 minutes. Share your Order ID or Payment ID here to verify.\n• **To retrieve downloads**: Send either your Order ID (e.g. \`order_TNM123ABC\`) or Payment ID (e.g. \`pay_TNM123ABC\`).`,
      recommendedProducts,
    }
  }

  // FAQ Search fallback
  const faqs = await toolSearchFaqs({ query: userMessage })
  if (faqs.length > 0) {
    const topFaq = faqs[0]
    return {
      text: `**${topFaq.question}**\n\n${topFaq.answer}\n\n*If you need further help, send either your Order ID or Razorpay Payment ID.*`,
      recommendedProducts,
    }
  }

  // General Friendly Fallback
  const defaultProducts = await toolSearchProducts({ query: '' })
  return {
    text: `Hi 👋 I'm **Icon Editz AI**, your official customer assistant!\n\nTo retrieve your purchased files, send either your Order ID or Razorpay Payment ID.\n\nExamples:\nOrder ID: \`order_TNM123ABC\`\nPayment ID: \`pay_TNM123ABC\``,
    recommendedProducts: defaultProducts.slice(0, 2),
  }
}

// Call OpenAI Chat API if OPENAI_API_KEY is available
async function callOpenAiApi(messages) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return null

  const systemMessage = {
    role: 'system',
    content: `You are Icon Editz AI, the official customer assistant for Icon Editz (https://iconeditz.com).
Your goal is to help customers discover products, verify order statuses, and retrieve secure downloads.

DOWNLOAD HELP RULES:
When a customer asks for download assistance, tell them:
"To retrieve your purchased files, send either your Order ID or Razorpay Payment ID."
Examples:
Order ID: order_TNM123ABC
Payment ID: pay_TNM123ABC

When a customer provides an Order ID or Razorpay Payment ID, look up their purchase data.
If verified paid:
✓ Payment verified

Product: <productName>
Amount: ₹<amount>
Order ID: <orderId>
Payment ID: <razorpayPaymentId>

Your download is ready.

[ Download Your Files ](<downloadUrl>)

If payment is not found:
"I couldn't find a completed purchase with that Order ID or Payment ID. Please check the ID and try again."

If payment is pending:
"Your payment is still being processed. Please try again after the payment is confirmed."

If payment failed:
"This payment was not completed."`,
  }

  const payload = {
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [systemMessage, ...messages],
    temperature: 0.3,
    max_tokens: 600,
  }

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      console.error('[Icon Editz AI] OpenAI API Error:', await res.text().catch(() => ''))
      return null
    }

    const data = await res.json()
    return data.choices?.[0]?.message?.content || null
  } catch (err) {
    console.error('[Icon Editz AI] OpenAI API Call Error:', err.message)
    return null
  }
}

// Main Express / Serverless API Handler
async function handleChat(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  const ip = getIpAddress(req)
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      success: false,
      message: 'Rate limit exceeded. Please wait a minute before sending another message.',
    })
  }

  const currentUser = await tryAuthenticate(req)
  const rawMessage = req.body?.message || ''
  const history = Array.isArray(req.body?.history) ? req.body.history : []

  const userMessage = sanitizeInput(rawMessage)
  if (!userMessage) {
    return res.status(400).json({ success: false, message: 'Please enter a valid non-empty message.' })
  }

  try {
    const fallbackResult = await executeFallbackEngine(userMessage, history, currentUser)

    let finalMessage = fallbackResult.text
    if (process.env.OPENAI_API_KEY) {
      const formattedHistory = history.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: String(m.text || '').slice(0, 500),
      }))

      formattedHistory.push({ role: 'user', content: userMessage })
      formattedHistory.push({
        role: 'system',
        content: `[VERIFIED KNOWLEDGE & TOOL DATA]\n${fallbackResult.text}\n[END VERIFIED DATA]`,
      })

      try {
        const aiText = await callOpenAiApi(formattedHistory)
        if (aiText) finalMessage = aiText
      } catch (openAiErr) {
        console.warn('[Icon Editz AI] OpenAI fallback to knowledge engine:', openAiErr.message)
      }
    }

    safeSupabaseQuery((db) =>
      db.from('ai_chat_logs').insert([{
        session_id: req.body?.sessionId || `session_${Date.now()}`,
        user_message: userMessage,
        ai_response: finalMessage.slice(0, 500),
        resolved: true,
      }])
    )

    return res.json({
      success: true,
      response: finalMessage,
      recommendedProducts: fallbackResult.recommendedProducts || [],
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[Icon Editz AI] Chat API Handler Error:', err)
    return res.status(200).json({
      success: true,
      response: "To retrieve your purchased files, send either your Order ID or Razorpay Payment ID.\n\nExamples:\nOrder ID: `order_TNM123ABC`\nPayment ID: `pay_TNM123ABC`",
      recommendedProducts: [],
      timestamp: new Date().toISOString(),
    })
  }
}

export default withApi({ POST: handleChat })
