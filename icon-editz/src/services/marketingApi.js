// src/services/marketingApi.js
import { request } from '../utils/api'

/**
 * Generate or retrieve persistent session ID for guest/user tracking
 */
export function getOrCreateSessionId() {
  if (typeof window === 'undefined') return 'session_server'
  let sid = localStorage.getItem('ie_session_id')
  if (!sid) {
    sid = 'sess_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
    localStorage.setItem('ie_session_id', sid)
  }
  return sid
}

/**
 * Track Product View
 */
export async function trackProductView({ product, customerEmail = '', customerPhone = '' }) {
  if (!product?.id) return
  const sessionId = getOrCreateSessionId()

  try {
    await request('/api/tracking', {
      method: 'POST',
      body: {
        action: 'view',
        product_id: product.id,
        product_name: product.title || product.name || 'Creative Product',
        price: Number(product.discount_price ?? product.discountPrice ?? (product.price || 0)),
        session_id: sessionId,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        event_type: 'product_view',
      },
    })
  } catch (e) {
    console.warn('[Tracking View Warning]', e.message)
  }
}

/**
 * Track Intent Event (price_view, add_to_cart, checkout_started, purchase_completed)
 */
export async function trackIntentEvent({ productId, productName = '', price = 0, eventType = 'product_view', customerEmail = '', customerPhone = '' }) {
  if (!productId) return
  const sessionId = getOrCreateSessionId()

  try {
    await request('/api/tracking', {
      method: 'POST',
      body: {
        action: 'intent',
        product_id: productId,
        product_name: productName,
        price: Number(price || 0),
        session_id: sessionId,
        event_type: eventType,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      },
    })
  } catch (e) {
    console.warn('[Tracking Intent Warning]', e.message)
  }
}

/**
 * Fetch Potential Customers (Admin)
 */
export async function fetchPriceViewers({ filter = 'all', search = '' } = {}, token = null) {
  const query = new URLSearchParams({ action: 'price-viewers', filter, search }).toString()
  return await request(`/api/marketing?${query}`, { method: 'GET', token })
}

/**
 * Create Targeted Offer (Admin)
 */
export async function createTargetedCoupon(payload, token = null) {
  return await request('/api/marketing?action=create-coupon', {
    method: 'POST',
    body: payload,
    token,
  })
}

/**
 * Send Marketing Campaign (Admin)
 */
export async function sendRemarketingCampaign(payload, token = null) {
  return await request('/api/marketing?action=send-campaign', {
    method: 'POST',
    body: payload,
    token,
  })
}

/**
 * Fetch Marketing Stats (Admin Dashboard)
 */
export async function fetchMarketingStats(token = null) {
  return await request('/api/marketing?action=stats', { method: 'GET', token })
}
