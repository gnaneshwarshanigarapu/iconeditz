import { trackMetaPageView } from '../lib/metaPixel'
import { trackGA4PageView } from '../lib/ga4'
import { trackVisitorPageView } from '../lib/visitorTracker'

export const pushToDataLayer = (event, data) => {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event,
    ...data,
  })
}

export const trackPageView = (path) => {
  if (typeof window === 'undefined') return
  pushToDataLayer('page_view', {
    page: {
      path,
      url: window.location.href,
    },
  })
  trackMetaPageView()
  trackGA4PageView(path)
  trackVisitorPageView(path)
}

export const trackEvent = (eventName, eventData) => {
  pushToDataLayer(eventName, eventData)
}

export const trackGaCommerce = (eventName, product, transactionId) => {
  if (!product) return
  const value = Number(product.discountPrice ?? product.discount_price ?? product.price ?? 0)
  const payload = {
    currency: 'INR',
    value,
    items: [
      {
        item_id: String(product.id || 'unknown'),
        item_name: product.title || product.name,
        item_category: product.category || 'Digital product',
        price: value,
        quantity: 1,
      },
    ],
  }
  if (transactionId) payload.transaction_id = String(transactionId)
  if (typeof window !== 'undefined' && window.gtag) window.gtag('event', eventName, payload)
  pushToDataLayer(eventName, payload)
}
