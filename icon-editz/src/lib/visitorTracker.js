/**
 * Anonymous First-Party Visitor Tracker for Icon Editz
 * Privacy-friendly: No GPS, no exact address, no PII, non-blocking.
 */

const VISITOR_STORAGE_KEY = 'ie_visitor_id'
const SESSION_STORAGE_KEY = 'ie_session_id'
const SESSION_TIMESTAMP_KEY = 'ie_session_last_active'
const SESSION_TIMEOUT_MS = 30 * 60 * 1000 // 30 minutes inactivity window
const HEARTBEAT_INTERVAL_MS = 45 * 1000 // 45 seconds

let heartbeatTimer = null
let currentLandingPage = ''
let lastSentPath = ''

/**
 * Generate a random anonymous UUID
 */
function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'vis_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

/**
 * Get or create persistent anonymous visitor identifier
 */
export function getVisitorId() {
  if (typeof window === 'undefined') return ''
  try {
    let visitorId = localStorage.getItem(VISITOR_STORAGE_KEY)
    if (!visitorId) {
      visitorId = generateUUID()
      localStorage.setItem(VISITOR_STORAGE_KEY, visitorId)
    }
    return visitorId
  } catch {
    return generateUUID()
  }
}

/**
 * Get or create 30-min inactivity session identifier
 */
export function getSessionId() {
  if (typeof window === 'undefined') return ''
  try {
    const now = Date.now()
    const lastActive = parseInt(sessionStorage.getItem(SESSION_TIMESTAMP_KEY) || '0', 10)
    let sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY)

    if (!sessionId || now - lastActive > SESSION_TIMEOUT_MS) {
      sessionId = 'sess_' + generateUUID()
      sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId)
    }

    sessionStorage.setItem(SESSION_TIMESTAMP_KEY, String(now))
    return sessionId
  } catch {
    return 'sess_' + generateUUID()
  }
}

/**
 * Detect coarse device category
 */
function detectDeviceType() {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent || ''
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet'
  }
  if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(ua)) {
    return 'mobile'
  }
  return 'desktop'
}

/**
 * Detect normalized browser name
 */
function detectBrowser() {
  if (typeof navigator === 'undefined') return 'Unknown'
  const ua = navigator.userAgent || ''
  if (ua.includes('Edg/')) return 'Edge'
  if (ua.includes('Chrome/') && !ua.includes('Edg/')) return 'Chrome'
  if (ua.includes('Safari/') && !ua.includes('Chrome/')) return 'Safari'
  if (ua.includes('Firefox/')) return 'Firefox'
  if (ua.includes('OPR/') || ua.includes('Opera/')) return 'Opera'
  return 'Unknown'
}

/**
 * Detect normalized operating system
 */
function detectOS() {
  if (typeof navigator === 'undefined') return 'Unknown'
  const ua = navigator.userAgent || ''
  if (ua.includes('Win')) return 'Windows'
  if (ua.includes('Mac') && !ua.includes('iPhone') && !ua.includes('iPad')) return 'macOS'
  if (ua.includes('Android')) return 'Android'
  if (ua.includes('iPhone') || ua.includes('iPad') || ua.includes('iPod')) return 'iOS'
  if (ua.includes('Linux')) return 'Linux'
  return 'Unknown'
}

/**
 * Extract sanitized attribution parameters
 */
function getAttribution() {
  if (typeof window === 'undefined') return { referrer: '', utmSource: '', utmMedium: '', utmCampaign: '' }
  try {
    const params = new URLSearchParams(window.location.search)
    return {
      referrer: document.referrer ? document.referrer.substring(0, 500) : '',
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
    }
  } catch {
    return { referrer: '', utmSource: '', utmMedium: '', utmCampaign: '' }
  }
}

/**
 * Check if the active session is a logged-in admin to exclude from public visitor metrics
 */
function isCurrentUserAdmin() {
  if (typeof window === 'undefined') return false
  try {
    if (window.location.pathname.startsWith('/admin')) return true
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && (key.includes('supabase.auth.token') || key.includes('auth-token'))) {
        const item = localStorage.getItem(key)
        if (item && (item.includes('"role":"admin"') || item.includes('"role":"super_admin"'))) {
          return true
        }
      }
    }
  } catch {
    // Ignore storage check errors
  }
  return false
}

/**
 * Send visitor tracking payload asynchronously without blocking the UI
 */
async function sendVisitorPayload(payload) {
  if (typeof window === 'undefined') return

  const body = JSON.stringify(payload)

  // Use fetch with keepalive or sendBeacon for maximum non-blocking reliability
  try {
    if (typeof fetch === 'function') {
      fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {})
    } else if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/visitors', new Blob([body], { type: 'application/json' }))
    }
  } catch {
    // Non-blocking fallback
  }
}

/**
 * Track route change / page view
 */
export function trackVisitorPageView(path) {
  if (typeof window === 'undefined') return

  const currentPath = path || window.location.pathname + window.location.search
  if (!currentLandingPage) {
    currentLandingPage = currentPath
  }

  // Prevent duplicate page view sends on rapid re-renders
  if (lastSentPath === currentPath) return
  lastSentPath = currentPath

  const visitorId = getVisitorId()
  const sessionId = getSessionId()
  const attribution = getAttribution()

  const payload = {
    visitorId,
    sessionId,
    currentPage: currentPath,
    landingPage: currentLandingPage,
    referrer: attribution.referrer,
    utmSource: attribution.utmSource,
    utmMedium: attribution.utmMedium,
    utmCampaign: attribution.utmCampaign,
    deviceType: detectDeviceType(),
    browser: detectBrowser(),
    os: detectOS(),
    isAdmin: isCurrentUserAdmin(),
    isHeartbeat: false,
  }

  sendVisitorPayload(payload)
}

/**
 * Send lightweight live heartbeat
 */
export function sendVisitorHeartbeat() {
  if (typeof window === 'undefined' || (document && document.hidden)) return

  const visitorId = getVisitorId()
  const sessionId = getSessionId()
  const currentPath = window.location.pathname + window.location.search

  const payload = {
    visitorId,
    sessionId,
    currentPage: currentPath,
    deviceType: detectDeviceType(),
    browser: detectBrowser(),
    os: detectOS(),
    isAdmin: isCurrentUserAdmin(),
    isHeartbeat: true,
  }

  sendVisitorPayload(payload)
}

/**
 * Initialize automatic visitor tracking and background heartbeat
 */
export function initVisitorTracking() {
  if (typeof window === 'undefined') return

  // Track initial page view
  trackVisitorPageView(window.location.pathname + window.location.search)

  // Start heartbeat interval if not running
  if (!heartbeatTimer) {
    heartbeatTimer = setInterval(() => {
      sendVisitorHeartbeat()
    }, HEARTBEAT_INTERVAL_MS)
  }

  // Send heartbeat when visitor returns to tab
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        sendVisitorHeartbeat()
      }
    })
  }
}
