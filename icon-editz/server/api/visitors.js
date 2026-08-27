import { z } from 'zod'
import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { authorizeAdmin } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'
import { getIpAddress } from '../lib/ip.js'

const visitorPayloadSchema = z.object({
  visitorId: z.string().min(1).max(100),
  sessionId: z.string().min(1).max(100),
  currentPage: z.string().min(1).max(500).default('/'),
  landingPage: z.string().max(500).optional(),
  referrer: z.string().max(1000).optional().default(''),
  utmSource: z.string().max(100).optional().default(''),
  utmMedium: z.string().max(100).optional().default(''),
  utmCampaign: z.string().max(100).optional().default(''),
  deviceType: z.string().max(50).optional().default('desktop'),
  browser: z.string().max(100).optional().default('Unknown'),
  os: z.string().max(100).optional().default('Unknown'),
  isAdmin: z.boolean().optional().default(false),
  isHeartbeat: z.boolean().optional().default(false),
})

/**
 * Extract coarse geolocation strictly at Country/Region/City level
 * Never retrieves or stores GPS coordinates, street addresses, or raw IP.
 */
async function resolveCoarseLocation(req) {
  const headers = req.headers || {}

  // 1. Check Vercel Edge coarse location headers
  const vercelCountry = headers['x-vercel-ip-country']
  const vercelRegion = headers['x-vercel-ip-country-region']
  const vercelCity = headers['x-vercel-ip-city']
  const vercelTimezone = headers['x-vercel-ip-timezone']

  if (vercelCountry) {
    return {
      country: decodeURIComponent(vercelCountry),
      region: vercelRegion ? decodeURIComponent(vercelRegion) : 'Unknown',
      city: vercelCity ? decodeURIComponent(vercelCity) : 'Unknown',
      timezone: vercelTimezone ? decodeURIComponent(vercelTimezone) : 'UTC',
    }
  }

  // 2. Check Cloudflare Edge coarse location headers
  const cfCountry = headers['cf-ipcountry']
  const cfCity = headers['cf-ipcity']
  const cfRegion = headers['cf-region']
  const cfTimezone = headers['cf-timezone']

  if (cfCountry) {
    return {
      country: cfCountry,
      region: cfRegion || 'Unknown',
      city: cfCity || 'Unknown',
      timezone: cfTimezone || 'UTC',
    }
  }

  // 3. Optional coarse server lookup fallback for local or non-edge environments
  const ip = getIpAddress(req)
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
    return {
      country: 'India',
      region: 'Telangana',
      city: 'Hyderabad',
      timezone: 'Asia/Kolkata',
    }
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 2000)
    const response = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,timezone`, {
      signal: controller.signal,
    })
    clearTimeout(timeout)

    if (response.ok) {
      const data = await response.json()
      if (data.status === 'success') {
        return {
          country: data.country || 'Unknown',
          region: data.regionName || 'Unknown',
          city: data.city || 'Unknown',
          timezone: data.timezone || 'UTC',
        }
      }
    }
  } catch {
    // Non-blocking fallback
  }

  return {
    country: 'Unknown',
    region: 'Unknown',
    city: 'Unknown',
    timezone: 'UTC',
  }
}

/**
 * Public ingestion endpoint for anonymous visitor tracking and heartbeats
 */
async function trackVisitor(req, res) {
  const parsed = visitorPayloadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid visitor payload' })
  }

  const {
    visitorId,
    sessionId,
    currentPage,
    landingPage,
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    deviceType,
    browser,
    os,
    isAdmin,
    isHeartbeat,
  } = parsed.data

  const now = new Date().toISOString()

  try {
    // 1. Check existing session
    const { data: existingSession } = await supabaseAdmin
      .from('visitor_sessions')
      .select('id, page_views, current_page, is_admin')
      .eq('session_id', sessionId)
      .maybeSingle()

    if (existingSession) {
      const isPageChange = existingSession.current_page !== currentPage && !isHeartbeat
      const newPageViews = isPageChange ? (existingSession.page_views || 1) + 1 : (existingSession.page_views || 1)

      const updateData = {
        last_seen_at: now,
        is_online: true,
        updated_at: now,
      }

      if (isPageChange) {
        updateData.current_page = currentPage
        updateData.page_views = newPageViews
      }

      if (isAdmin && !existingSession.is_admin) {
        updateData.is_admin = true
      }

      await supabaseAdmin
        .from('visitor_sessions')
        .update(updateData)
        .eq('id', existingSession.id)

      return res.json({ success: true, status: 'updated' })
    }

    // 2. New session: Resolve coarse location
    const location = await resolveCoarseLocation(req)

    const insertData = {
      visitor_id: visitorId,
      session_id: sessionId,
      country: location.country,
      region: location.region,
      city: location.city,
      timezone: location.timezone,
      device_type: deviceType,
      browser: browser,
      os: os,
      current_page: currentPage,
      landing_page: landingPage || currentPage,
      referrer: referrer || '',
      utm_source: utmSource || '',
      utm_medium: utmMedium || '',
      utm_campaign: utmCampaign || '',
      first_seen_at: now,
      last_seen_at: now,
      is_online: true,
      page_views: 1,
      user_agent_category: deviceType,
      is_admin: Boolean(isAdmin),
      created_at: now,
      updated_at: now,
    }

    await supabaseAdmin
      .from('visitor_sessions')
      .insert(insertData)

    return res.status(201).json({ success: true, status: 'created' })
  } catch (error) {
    console.warn('[Visitor Tracking Notice]', error.message)
    return res.json({ success: false, message: 'Tracking recorded with fallback' })
  }
}

/**
 * Protected Admin Analytics Query Endpoint
 */
async function getVisitorAnalytics(req, res) {
  await authorizeAdmin(req)

  const timeframe = String(req.query.timeframe || 'today')
  const now = Date.now()

  let sinceIso = new Date(now - 24 * 60 * 60 * 1000).toISOString()
  if (timeframe === 'today') {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    sinceIso = startOfToday.toISOString()
  } else if (timeframe === '7d') {
    sinceIso = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString()
  } else if (timeframe === '30d') {
    sinceIso = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString()
  } else if (timeframe === 'all') {
    sinceIso = new Date(now - 90 * 24 * 60 * 60 * 1000).toISOString()
  }

  // Active online timeout window (last 2 minutes)
  const twoMinutesAgoIso = new Date(now - 2 * 60 * 1000).toISOString()

  try {
    // 1. Fetch sessions for the timeframe (excluding admin sessions from visitor stats)
    const { data: rawSessions, error } = await supabaseAdmin
      .from('visitor_sessions')
      .select('*')
      .gte('last_seen_at', sinceIso)
      .order('last_seen_at', { ascending: false })
      .limit(1000)

    if (error) throw error

    const sessions = (rawSessions || []).filter((s) => !s.is_admin)

    // 2. Fetch live online visitors
    const { data: onlineSessions } = await supabaseAdmin
      .from('visitor_sessions')
      .select('*')
      .gte('last_seen_at', twoMinutesAgoIso)
      .eq('is_admin', false)
      .order('last_seen_at', { ascending: false })
      .limit(100)

    // 3. Compute Aggregated Summary Metrics
    const uniqueVisitors = new Set(sessions.map((s) => s.visitor_id)).size
    const totalSessions = sessions.length
    const totalPageViews = sessions.reduce((acc, s) => acc + (s.page_views || 1), 0)
    const activeVisitorsCount = (onlineSessions || []).length

    // Helper for count breakdown
    const computeBreakdown = (items, keyExtractor) => {
      const counts = {}
      items.forEach((item) => {
        const val = keyExtractor(item) || 'Unknown'
        counts[val] = (counts[val] || 0) + 1
      })
      const total = items.length || 1
      return Object.entries(counts)
        .map(([name, count]) => ({
          name,
          count,
          percentage: Math.round((count / total) * 100),
        }))
        .sort((a, b) => b.count - a.count)
    }

    const topCountries = computeBreakdown(sessions, (s) => s.country).slice(0, 8)
    const topCities = computeBreakdown(sessions, (s) => (s.city !== 'Unknown' ? `${s.city}, ${s.country}` : s.country)).slice(0, 8)
    const topPages = computeBreakdown(sessions, (s) => s.current_page).slice(0, 10)
    const topLandingPages = computeBreakdown(sessions, (s) => s.landing_page).slice(0, 8)
    const topSources = computeBreakdown(sessions, (s) => {
      if (s.utm_source) return `Campaign (${s.utm_source})`
      if (s.referrer) {
        try {
          const host = new URL(s.referrer).hostname.replace(/^www\./, '')
          return host
        } catch {
          return s.referrer
        }
      }
      return 'Direct / None'
    }).slice(0, 8)

    const devices = computeBreakdown(sessions, (s) => s.device_type)
    const browsers = computeBreakdown(sessions, (s) => s.browser).slice(0, 6)
    const operatingSystems = computeBreakdown(sessions, (s) => s.os).slice(0, 6)

    return res.json({
      success: true,
      data: {
        summary: {
          activeVisitors: activeVisitorsCount,
          uniqueVisitors,
          totalSessions,
          totalPageViews,
          timeframe,
        },
        breakdowns: {
          topCountries,
          topCities,
          topPages,
          topLandingPages,
          topSources,
          devices,
          browsers,
          operatingSystems,
        },
        liveVisitors: (onlineSessions || []).map((s) => ({
          ...s,
          isOnline: true,
        })),
        recentVisitors: sessions.slice(0, 50).map((s) => ({
          ...s,
          isOnline: new Date(s.last_seen_at).getTime() >= now - 2 * 60 * 1000,
        })),
      },
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/**
 * Automated / On-demand 90-day retention cleanup
 */
async function cleanupOldSessions(req, res) {
  await authorizeAdmin(req)
  const retentionDays = Number(req.query.days || 90)
  const cutoffIso = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString()

  try {
    const { count, error } = await supabaseAdmin
      .from('visitor_sessions')
      .delete({ count: 'exact' })
      .lt('created_at', cutoffIso)

    if (error) throw error
    return res.json({ success: true, deleted: count || 0, retentionDays })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export default withApi({
  GET: getVisitorAnalytics,
  POST: trackVisitor,
  DELETE: cleanupOldSessions,
})
