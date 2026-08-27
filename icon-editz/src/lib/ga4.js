export const getGA4MeasurementId = () => {
  return import.meta.env.VITE_GA4_MEASUREMENT_ID || 'G-RS888QH7ZR'
}

let isGA4Initialized = false
const trackedPurchases = new Set()

/**
 * Initialize Google Analytics 4 (gtag.js) asynchronously and safely.
 * Injects script only once.
 */
export function initGA4(customId) {
  if (typeof window === 'undefined') return false

  const measurementId = customId || getGA4MeasurementId()
  if (!measurementId || measurementId === 'G-XXXXXXXXXX') {
    return false
  }

  if (isGA4Initialized || window._ga4Initialized) {
    return true
  }

  try {
    window.dataLayer = window.dataLayer || []
    if (!window.gtag) {
      window.gtag = function () {
        window.dataLayer.push(arguments)
      }
    }

    // Config gtag base
    window.gtag('js', new Date())
    window.gtag('config', measurementId, {
      send_page_view: false, // Managed manually via React Router SPA tracking
    })

    // Load async script if not present
    if (!document.getElementById('ga4-script')) {
      const script = document.createElement('script')
      script.id = 'ga4-script'
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
      script.onerror = () => {
        console.warn('[GA4] Script failed to load (likely blocked by client).')
      }

      const firstScript = document.getElementsByTagName('script')[0]
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript)
      } else {
        document.head.appendChild(script)
      }
    }

    isGA4Initialized = true
    window._ga4Initialized = true
    return true
  } catch (error) {
    console.warn('[GA4] Initialization error:', error)
    return false
  }
}

/**
 * Generic GA4 event dispatcher with safety wrapper
 */
export function trackGA4Event(eventName, eventParams = {}) {
  try {
    if (!isGA4Initialized && !window._ga4Initialized) {
      initGA4()
    }
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, eventParams)
    }
  } catch (error) {
    console.warn(`[GA4] Error sending event "${eventName}":`, error)
  }
}

/**
 * SPA PageView tracking
 */
export function trackGA4PageView(path, title) {
  const currentPath = path || (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/')
  const currentTitle = title || (typeof document !== 'undefined' ? document.title : '')
  const measurementId = getGA4MeasurementId()

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    if (measurementId && measurementId !== 'G-XXXXXXXXXX') {
      window.gtag('config', measurementId, {
        page_path: currentPath,
        page_title: currentTitle,
        page_location: window.location.href,
      })
    }
    window.gtag('event', 'page_view', {
      page_path: currentPath,
      page_title: currentTitle,
      page_location: typeof window !== 'undefined' ? window.location.href : '',
    })
  }
}

/**
 * Helper to build standard GA4 item object from product
 */
function buildGA4Item(product = {}) {
  const price = Number(
    product.discountPrice ?? product.discount_price ?? product.price ?? 0
  )
  return {
    item_id: String(product.id || 'unknown'),
    item_name: product.title || product.name || 'Creative Asset',
    item_category: product.category || 'Digital Product',
    price,
    quantity: 1,
  }
}

/**
 * Ecommerce view_item
 */
export function trackGA4ViewItem(product) {
  if (!product) return
  const item = buildGA4Item(product)
  trackGA4Event('view_item', {
    currency: 'INR',
    value: item.price,
    items: [item],
  })
}

/**
 * Ecommerce add_to_cart
 */
export function trackGA4AddToCart(product) {
  if (!product) return
  const item = buildGA4Item(product)
  trackGA4Event('add_to_cart', {
    currency: 'INR',
    value: item.price,
    items: [item],
  })
}

/**
 * Ecommerce begin_checkout
 */
export function trackGA4BeginCheckout(product) {
  if (!product) return
  const item = buildGA4Item(product)
  trackGA4Event('begin_checkout', {
    currency: 'INR',
    value: item.price,
    items: [item],
  })
}

/**
 * Ecommerce purchase (with strict duplicate protection)
 */
export function trackGA4Purchase(product, orderDetails = {}, transactionId) {
  if (!product) return

  const verifiedTxId = String(
    transactionId || orderDetails.orderId || orderDetails.id || ''
  )

  if (!verifiedTxId) return

  // Prevent duplicate purchase tracking on page refresh / re-renders
  if (trackedPurchases.has(verifiedTxId)) {
    return
  }

  if (typeof window !== 'undefined' && window.sessionStorage) {
    const key = `ga4_purchased_${verifiedTxId}`
    if (window.sessionStorage.getItem(key)) {
      return
    }
    try {
      window.sessionStorage.setItem(key, 'true')
    } catch {
      // Ignore storage errors
    }
  }

  trackedPurchases.add(verifiedTxId)

  const verifiedAmount = Number(
    orderDetails.amount ??
      orderDetails.amountPaid ??
      product.discountPrice ??
      product.discount_price ??
      product.price ??
      0
  )

  const item = {
    ...buildGA4Item(product),
    price: verifiedAmount,
  }

  trackGA4Event('purchase', {
    transaction_id: verifiedTxId,
    currency: 'INR',
    value: verifiedAmount,
    items: [item],
  })
}

/**
 * Lead generation event (strictly non-PII)
 */
export function trackGA4GenerateLead(leadData = {}) {
  trackGA4Event('generate_lead', {
    currency: 'INR',
    value: Number(leadData.value || 0),
    lead_type: leadData.lead_type || 'enquiry',
    service: leadData.service || undefined,
  })
}
