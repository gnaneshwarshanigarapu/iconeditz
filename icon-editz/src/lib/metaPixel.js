const DEFAULT_PIXEL_ID = '1275318392332772'

export const getMetaPixelId = () => {
  return import.meta.env.VITE_META_PIXEL_ID || DEFAULT_PIXEL_ID
}

let isInitialized = false

/**
 * Initialize Meta Pixel asynchronously and safely.
 * Will only initialize once.
 */
export function initMetaPixel(customPixelId) {
  if (typeof window === 'undefined') return false

  const pixelId = customPixelId || getMetaPixelId()
  if (!pixelId) return false

  if (isInitialized || window._metaPixelInitialized) {
    return true
  }

  try {
    // Standard Meta Pixel base loader
    if (!window.fbq) {
      const fbq = function (...args) {
        if (fbq.callMethod) {
          fbq.callMethod(...args)
        } else {
          fbq.queue.push(args)
        }
      }
      fbq.queue = []
      fbq.loaded = true
      fbq.version = '2.0'
      window.fbq = fbq
      window._fbq = fbq

      const script = document.createElement('script')
      script.async = true
      script.src = 'https://connect.facebook.net/en_US/fbevents.js'
      script.onerror = () => {
        // Suppress ad-blocker / network load errors gracefully
        console.warn('[Meta Pixel] Script could not be loaded (likely blocked by client).')
      }

      const firstScript = document.getElementsByTagName('script')[0]
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript)
      } else {
        document.head.appendChild(script)
      }
    }

    // Call init
    window.fbq('init', pixelId)
    isInitialized = true
    window._metaPixelInitialized = true

    // Add noscript fallback if not present
    if (!document.getElementById('meta-pixel-noscript')) {
      const noscript = document.createElement('noscript')
      noscript.id = 'meta-pixel-noscript'
      noscript.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${encodeURIComponent(
        pixelId
      )}&ev=PageView&noscript=1" alt="" />`
      document.body.appendChild(noscript)
    }

    return true
  } catch (error) {
    console.warn('[Meta Pixel] Initialization error:', error)
    return false
  }
}

/**
 * Generic event tracker with safety fallback.
 */
export function metaEvent(name, data = {}, eventId) {
  try {
    if (!isInitialized && !window._metaPixelInitialized) {
      initMetaPixel()
    }
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      if (eventId) {
        window.fbq('track', name, data, { eventID: eventId })
      } else {
        window.fbq('track', name, data)
      }
    }
  } catch (error) {
    console.warn(`[Meta Pixel] Error tracking event "${name}":`, error)
  }
}

/**
 * Extract dynamic standard commerce data from existing product object.
 */
export const commerceData = (product = {}) => {
  const price = Number(
    product.discountPrice ?? product.discount_price ?? product.price ?? 0
  )
  return {
    content_name: product.title || product.name || 'Creative Asset',
    content_ids: product.id ? [String(product.id)] : [],
    content_type: 'product',
    content_category: product.category || 'Digital Product',
    value: price,
    currency: 'INR',
  }
}

/**
 * Standard PageView event
 */
export function trackMetaPageView() {
  metaEvent('PageView')
}

/**
 * Standard ViewContent event
 */
export function trackMetaViewContent(product) {
  if (!product) return
  const data = commerceData(product)
  metaEvent('ViewContent', data)
}

/**
 * Standard AddToCart event
 */
export function trackMetaAddToCart(product) {
  if (!product) return
  const data = commerceData(product)
  metaEvent('AddToCart', data)
}

/**
 * Standard InitiateCheckout event
 */
export function trackMetaInitiateCheckout(product, count = 1) {
  if (!product) return
  const data = {
    ...commerceData(product),
    num_items: count,
  }
  metaEvent('InitiateCheckout', data)
}

/**
 * Standard Purchase event (only fires on verified successful payment)
 */
export function trackMetaPurchase(product, orderDetails = {}, eventId) {
  if (!product) return
  const verifiedAmount = Number(
    orderDetails.amount ??
      orderDetails.amountPaid ??
      product.discountPrice ??
      product.discount_price ??
      product.price ??
      0
  )

  const data = {
    content_name: product.title || product.name || 'Creative Asset',
    content_ids: product.id ? [String(product.id)] : [],
    content_type: 'product',
    content_category: product.category || 'Digital Product',
    value: verifiedAmount,
    currency: 'INR',
    num_items: 1,
  }

  metaEvent('Purchase', data, eventId)
}

/**
 * Standard Lead event
 */
export function trackMetaLead(leadData = {}, eventId) {
  metaEvent('Lead', leadData, eventId)
}
