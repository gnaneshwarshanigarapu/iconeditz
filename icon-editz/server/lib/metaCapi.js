import crypto from 'node:crypto'
import { getIpAddress } from './ip.js'

const DEFAULT_PIXEL_ID = '1275318392332772'
const GRAPH_API_VERSION = process.env.META_GRAPH_API_VERSION || 'v21.0'

// Simple in-memory Set to prevent duplicate CAPI events within the same runtime lifecycle
const processedEventIds = new Set()

/**
 * SHA-256 hash helper with normalization
 */
export function hashSha256(value) {
  if (!value) return undefined
  const cleaned = String(value).trim()
  if (!cleaned) return undefined
  return crypto.createHash('sha256').update(cleaned).digest('hex')
}

/**
 * Normalize and hash email for Meta CAPI
 */
export function hashEmail(email) {
  if (!email) return undefined
  const normalized = String(email).trim().toLowerCase()
  return hashSha256(normalized)
}

/**
 * Normalize and hash phone number according to Meta E.164 guidelines
 */
export function hashPhone(phone) {
  if (!phone) return undefined
  let digits = String(phone).replace(/\D/g, '')
  if (!digits) return undefined

  // If 10 digits without country code (Indian mobile), prefix 91
  if (digits.length === 10) {
    digits = '91' + digits
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = '91' + digits.slice(1)
  }

  return hashSha256(digits)
}

/**
 * Extract cookies from HTTP request headers
 */
function parseCookies(req) {
  const list = {}
  const rc = req?.headers?.cookie
  if (!rc) return list

  rc.split(';').forEach((cookie) => {
    const parts = cookie.split('=')
    const key = parts[0]?.trim()
    const val = parts.slice(1).join('=').trim()
    if (key) list[key] = decodeURIComponent(val)
  })
  return list
}

/**
 * Extract user data parameters for Meta Advanced Matching
 */
export function extractUserData(req, customer = {}) {
  const cookies = parseCookies(req)
  const userData = {}

  // Email
  const emailHash = hashEmail(customer.email || customer.customer_email || customer.user_email)
  if (emailHash) userData.em = [emailHash]

  // Phone
  const phoneHash = hashPhone(customer.phone || customer.customer_phone)
  if (phoneHash) userData.ph = [phoneHash]

  // Names
  const rawName = customer.name || customer.customer_name || customer.client_name || ''
  if (rawName.trim()) {
    const nameParts = rawName.trim().split(/\s+/)
    if (nameParts[0]) {
      const fnHash = hashSha256(nameParts[0].toLowerCase())
      if (fnHash) userData.fn = [fnHash]
    }
    if (nameParts.length > 1) {
      const lnHash = hashSha256(nameParts.slice(1).join(' ').toLowerCase())
      if (lnHash) userData.ln = [lnHash]
    }
  }

  // Client IP and User Agent
  const ip = getIpAddress(req)
  if (ip && ip !== '127.0.0.1') {
    userData.client_ip_address = ip
  }

  const userAgent = req?.headers?.['user-agent']
  if (userAgent) {
    userData.client_user_agent = userAgent
  }

  // Meta fbp and fbc cookies/headers
  const fbp = cookies._fbp || req?.headers?.['x-fbp']
  const fbc = cookies._fbc || req?.headers?.['x-fbc']
  if (fbp) userData.fbp = fbp
  if (fbc) userData.fbc = fbc

  return userData
}

/**
 * Generic reusable server-side Meta Conversions API dispatcher
 */
export async function sendMetaConversionEvent({
  eventName,
  eventTime = Math.floor(Date.now() / 1000),
  eventId,
  eventSourceUrl,
  actionSource = 'website',
  userData = {},
  customData = {},
  req = null,
}) {
  const pixelId = process.env.META_PIXEL_ID || process.env.VITE_META_PIXEL_ID || DEFAULT_PIXEL_ID
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN

  if (!accessToken) {
    // Gracefully skip if CAPI token is not configured in this environment
    return { success: false, skipped: true, reason: 'META_CAPI_ACCESS_TOKEN not configured' }
  }

  if (!pixelId) {
    return { success: false, skipped: true, reason: 'META_PIXEL_ID not configured' }
  }

  // Prevent duplicate transmissions of the same event_id
  if (eventId && processedEventIds.has(eventId)) {
    console.log(`[Meta CAPI] Skipping duplicate eventId: ${eventId}`)
    return { success: true, skipped: true, duplicate: true }
  }

  try {
    const finalUserData = {
      ...(req ? extractUserData(req) : {}),
      ...userData,
    }

    const sourceUrl = eventSourceUrl || req?.headers?.referer || 'https://iconeditz.com'

    const eventPayload = {
      event_name: eventName,
      event_time: eventTime,
      event_id: eventId || undefined,
      action_source: actionSource,
      event_source_url: sourceUrl,
      user_data: finalUserData,
      custom_data: Object.keys(customData).length > 0 ? customData : undefined,
    }

    const requestBody = {
      data: [eventPayload],
    }

    // Support optional test event code for Meta Events Manager testing
    const testCode = process.env.META_TEST_EVENT_CODE
    if (testCode) {
      requestBody.test_event_code = testCode.trim()
    }

    const endpoint = `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(
      pixelId
    )}/events?access_token=${encodeURIComponent(accessToken)}`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    const responseData = await response.json().catch(() => ({}))

    if (!response.ok) {
      const errorMsg = responseData?.error?.message || `HTTP status ${response.status}`
      console.warn(`[Meta CAPI Error] Event "${eventName}" failed: ${errorMsg}`)
      return { success: false, error: errorMsg }
    }

    if (eventId) {
      processedEventIds.add(eventId)
      // Cap memory set size
      if (processedEventIds.size > 2000) {
        const first = processedEventIds.values().next().value
        processedEventIds.delete(first)
      }
    }

    console.log(`[Meta CAPI Success] Event "${eventName}" sent successfully (eventId: ${eventId || 'n/a'})`)
    return { success: true, data: responseData }
  } catch (error) {
    console.warn(`[Meta CAPI Network/System Error] Event "${eventName}":`, error.message || error)
    return { success: false, error: error.message }
  }
}

/**
 * Server-side Purchase event helper
 */
export async function sendMetaPurchase(req, order, eventId) {
  if (!order) return { success: false }

  const verifiedAmount = Number(order.amount ?? order.total_amount ?? 0)
  const productIds = order.product_id ? [String(order.product_id)] : []

  const userData = extractUserData(req, {
    email: order.customer_email || order.user_email || order.email,
    phone: order.customer_phone || order.phone,
    name: order.customer_name || order.name,
  })

  const customData = {
    currency: 'INR',
    value: verifiedAmount,
    content_type: 'product',
    content_ids: productIds,
    content_name: order.product_name || 'Creative Asset',
    order_id: String(order.id || ''),
    num_items: 1,
  }

  return sendMetaConversionEvent({
    eventName: 'Purchase',
    eventId: eventId || `purchase_${order.id}`,
    userData,
    customData,
    req,
  })
}

/**
 * Server-side Lead event helper
 */
export async function sendMetaLead(req, leadData = {}, eventId) {
  const userData = extractUserData(req, {
    email: leadData.email,
    phone: leadData.phone,
    name: leadData.client_name || leadData.name,
  })

  const customData = {
    content_name: leadData.content_name || 'Project Enquiry',
    content_category: leadData.service || leadData.project_type || 'Lead',
  }

  return sendMetaConversionEvent({
    eventName: 'Lead',
    eventId: eventId || (leadData.id ? `lead_${leadData.id}` : undefined),
    userData,
    customData,
    req,
  })
}
