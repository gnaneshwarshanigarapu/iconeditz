import React, { useEffect, useState, useCallback } from 'react'
import {
  FiUsers,
  FiActivity,
  FiEye,
  FiGlobe,
  FiMonitor,
  FiSmartphone,
  FiTablet,
  FiCompass,
  FiRefreshCw,
  FiClock,
  FiTrendingUp,
  FiSearch,
  FiFilter,
} from 'react-icons/fi'
import { request } from '../../utils/api'

// Helper for relative timestamps
function formatTimeAgo(dateString) {
  if (!dateString) return 'Never'
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (seconds < 10) return 'Just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function getCountryFlag(countryName) {
  if (!countryName || countryName === 'Unknown') return '🌐'
  const c = countryName.toLowerCase()
  if (c.includes('india')) return '🇮🇳'
  if (c.includes('united states') || c === 'us' || c === 'usa') return '🇺🇸'
  if (c.includes('united kingdom') || c === 'uk') return '🇬🇧'
  if (c.includes('canada')) return '🇨🇦'
  if (c.includes('australia')) return '🇦🇺'
  if (c.includes('germany')) return '🇩🇪'
  if (c.includes('singapore')) return '🇸🇬'
  if (c.includes('united arab emirates') || c.includes('uae')) return '🇦🇪'
  return '🌍'
}

function getDeviceIcon(deviceType) {
  const d = (deviceType || '').toLowerCase()
  if (d === 'mobile') return <FiSmartphone className="text-[#8B5CF6]" />
  if (d === 'tablet') return <FiTablet className="text-[#A855F7]" />
  return <FiMonitor className="text-[#8B5CF6]" />
}

export default function VisitorAnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeframe, setTimeframe] = useState('today')
  const [search, setSearch] = useState('')
  const [deviceFilter, setDeviceFilter] = useState('all')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [lastRefreshed, setLastRefreshed] = useState(new Date())

  const fetchAnalytics = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true)
    setError('')
    try {
      const res = await request(`/api/visitors?timeframe=${encodeURIComponent(timeframe)}`)
      if (res?.data) {
        setData(res.data)
        setLastRefreshed(new Date())
      }
    } catch (err) {
      if (!isSilent) setError(err.message || 'Failed to load visitor analytics.')
    } finally {
      if (!isSilent) setLoading(false)
    }
  }, [timeframe])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  // Polling for live active visitors every 15 seconds
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      fetchAnalytics(true)
    }, 15000)
    return () => clearInterval(interval)
  }, [autoRefresh, fetchAnalytics])

  const summary = data?.summary || {
    activeVisitors: 0,
    uniqueVisitors: 0,
    totalSessions: 0,
    totalPageViews: 0,
  }

  const breakdowns = data?.breakdowns || {}
  const liveVisitors = data?.liveVisitors || []
  const recentVisitors = data?.recentVisitors || []

  // Filter visitors by search & device
  const filteredRecentVisitors = recentVisitors.filter((v) => {
    const matchesSearch =
      !search ||
      v.country?.toLowerCase().includes(search.toLowerCase()) ||
      v.city?.toLowerCase().includes(search.toLowerCase()) ||
      v.current_page?.toLowerCase().includes(search.toLowerCase()) ||
      v.referrer?.toLowerCase().includes(search.toLowerCase()) ||
      v.utm_source?.toLowerCase().includes(search.toLowerCase())

    const matchesDevice =
      deviceFilter === 'all' || v.device_type?.toLowerCase() === deviceFilter.toLowerCase()

    return matchesSearch && matchesDevice
  })

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto pb-16 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-3xl border border-[#282033] bg-[#0D0A14] px-8 py-6 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F7FF]">Live Visitor Analytics</h1>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#A855F7]">
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse" /> Live System
            </span>
          </div>
          <p className="mt-1 text-xs text-[#A9A3B8]">
            Real-time coarse geolocation, active sessions, and route traffic (privacy-safe, zero GPS/PII).
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Timeframe Selector */}
          <div className="inline-flex rounded-xl border border-[#282033] bg-[#11101A] p-1">
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeframe(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  timeframe === t.id
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'text-[#A9A3B8] hover:text-[#F8F7FF]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchAnalytics()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#282033] bg-[#15121F] px-3.5 py-2 text-xs font-semibold text-[#F8F7FF] hover:border-[#8B5CF6]/50 transition shadow-sm"
            title="Refresh analytics data"
          >
            <FiRefreshCw className={`text-[#8B5CF6] ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-semibold text-red-200">
          {error}
        </div>
      )}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Active Visitors */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
            <FiActivity className="text-6xl text-[#8B5CF6]" />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A9A3B8] mb-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B5CF6] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#8B5CF6]" />
            </span>
            Active Visitors Now
          </div>
          <div className="text-3xl font-extrabold text-[#F8F7FF] tracking-tight">
            {summary.activeVisitors}
          </div>
          <p className="mt-2 text-[11px] text-[#716B7E]">Active in last 2 minutes</p>
        </div>

        {/* Card 2: Unique Visitors */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A9A3B8] mb-2">
            <FiUsers className="text-[#8B5CF6]" />
            Unique Visitors
          </div>
          <div className="text-3xl font-extrabold text-[#F8F7FF] tracking-tight">
            {summary.uniqueVisitors}
          </div>
          <p className="mt-2 text-[11px] text-[#716B7E]">Across selected timeframe</p>
        </div>

        {/* Card 3: Total Sessions */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A9A3B8] mb-2">
            <FiClock className="text-[#A855F7]" />
            Total Sessions
          </div>
          <div className="text-3xl font-extrabold text-[#F8F7FF] tracking-tight">
            {summary.totalSessions}
          </div>
          <p className="mt-2 text-[11px] text-[#716B7E]">30-minute inactivity sessions</p>
        </div>

        {/* Card 4: Total Page Views */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A9A3B8] mb-2">
            <FiEye className="text-[#8B5CF6]" />
            Page Views
          </div>
          <div className="text-3xl font-extrabold text-[#F8F7FF] tracking-tight">
            {summary.totalPageViews}
          </div>
          <p className="mt-2 text-[11px] text-[#716B7E]">
            Avg {summary.totalSessions ? (summary.totalPageViews / summary.totalSessions).toFixed(1) : 1} pages/session
          </p>
        </div>
      </div>

      {/* Live Active Stream Table */}
      <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#211A2B] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-3 w-3 rounded-full bg-[#8B5CF6] animate-pulse" />
            <h2 className="text-base font-bold text-[#F8F7FF]">Live Active Visitors Stream</h2>
            <span className="text-xs text-[#716B7E] font-mono">({liveVisitors.length} live)</span>
          </div>

          <span className="text-[11px] text-[#716B7E]">
            Auto-refreshing every 15s • Last at {lastRefreshed.toLocaleTimeString()}
          </span>
        </div>

        {liveVisitors.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#716B7E]">
            <p>No active public visitors in the last 2 minutes.</p>
            <p className="mt-1 text-[11px] opacity-70">Open your website in an incognito window to see yourself live!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#211A2B] text-[#716B7E] uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Coarse Location</th>
                  <th className="py-3 px-3">Device / OS</th>
                  <th className="py-3 px-3">Active Page</th>
                  <th className="py-3 px-3">Source / Campaign</th>
                  <th className="py-3 px-3 text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#211A2B] text-[#F8F7FF]">
                {liveVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-[#15121F]/60 transition">
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/15 text-[#A855F7] border border-[#8B5CF6]/30">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" /> Online
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium">
                      <span className="mr-1.5">{getCountryFlag(v.country)}</span>
                      {v.city !== 'Unknown' ? `${v.city}, ` : ''}{v.country || 'Unknown'}
                      {v.region !== 'Unknown' && <span className="block text-[10px] text-[#716B7E]">{v.region}</span>}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {getDeviceIcon(v.device_type)}
                        <span className="capitalize">{v.device_type || 'desktop'}</span>
                        <span className="text-[#716B7E] text-[11px]">• {v.browser || 'Browser'} / {v.os || 'OS'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[#A855F7]">
                      {v.current_page}
                    </td>
                    <td className="py-3 px-3 text-[#A9A3B8]">
                      {v.utm_source ? (
                        <span className="text-[#8B5CF6]">Campaign ({v.utm_source})</span>
                      ) : v.referrer ? (
                        <span className="truncate max-w-[150px] inline-block">{v.referrer}</span>
                      ) : (
                        'Direct'
                      )}
                    </td>
                    <td className="py-3 px-3 text-right text-[#716B7E] font-mono">
                      {formatTimeAgo(v.last_seen_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Aggregate Breakdowns: 3 Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top Countries */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#211A2B] pb-3">
            <h3 className="text-sm font-bold text-[#F8F7FF] flex items-center gap-2">
              <FiGlobe className="text-[#8B5CF6]" /> Top Countries
            </h3>
            <span className="text-[11px] text-[#716B7E]">By sessions</span>
          </div>

          <div className="space-y-3">
            {(breakdowns.topCountries || []).length === 0 ? (
              <p className="text-xs text-[#716B7E] py-4 text-center">No location data yet.</p>
            ) : (
              (breakdowns.topCountries || []).map((c) => (
                <div key={c.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#F8F7FF] flex items-center gap-1.5">
                      <span>{getCountryFlag(c.name)}</span> {c.name}
                    </span>
                    <span className="text-[#A9A3B8] font-mono">{c.count} ({c.percentage}%)</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#0B0911] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] rounded-full"
                      style={{ width: `${Math.min(c.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Pages Viewed */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#211A2B] pb-3">
            <h3 className="text-sm font-bold text-[#F8F7FF] flex items-center gap-2">
              <FiTrendingUp className="text-[#A855F7]" /> Top Active Pages
            </h3>
            <span className="text-[11px] text-[#716B7E]">Visits</span>
          </div>

          <div className="space-y-2.5">
            {(breakdowns.topPages || []).length === 0 ? (
              <p className="text-xs text-[#716B7E] py-4 text-center">No page activity yet.</p>
            ) : (
              (breakdowns.topPages || []).map((p) => (
                <div key={p.name} className="flex items-center justify-between p-2 rounded-xl bg-[#0B0911] border border-[#211A2B] text-xs">
                  <span className="font-mono text-[#F8F7FF] truncate max-w-[200px]" title={p.name}>
                    {p.name}
                  </span>
                  <span className="text-[#A855F7] font-semibold font-mono">{p.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Traffic Sources & Devices */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#211A2B] pb-3">
            <h3 className="text-sm font-bold text-[#F8F7FF] flex items-center gap-2">
              <FiCompass className="text-[#8B5CF6]" /> Traffic Sources & Devices
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-[#716B7E] uppercase tracking-wider block mb-2">Sources</span>
              <div className="space-y-1.5">
                {(breakdowns.topSources || []).slice(0, 4).map((s) => (
                  <div key={s.name} className="flex justify-between items-center py-1 border-b border-[#211A2B]/40">
                    <span className="text-[#F8F7FF] truncate max-w-[180px]">{s.name}</span>
                    <span className="text-[#A9A3B8] font-mono">{s.count} ({s.percentage}%)</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-semibold text-[#716B7E] uppercase tracking-wider block mb-2">Devices</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                {(breakdowns.devices || []).map((d) => (
                  <div key={d.name} className="p-2.5 rounded-xl border border-[#211A2B] bg-[#0B0911]">
                    <span className="block text-[10px] text-[#716B7E] uppercase">{d.name}</span>
                    <span className="text-sm font-bold text-[#F8F7FF]">{d.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Visitor Sessions Table with Filters */}
      <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#211A2B] pb-4">
          <div>
            <h2 className="text-base font-bold text-[#F8F7FF]">Recent Visitor Sessions</h2>
            <p className="text-xs text-[#716B7E]">Chronological history of visitor arrivals, devices, and entry pages.</p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#716B7E] text-xs" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by country, city, page..."
                className="w-56 rounded-xl border border-[#282033] bg-[#0B0911] pl-8 pr-3 py-1.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6]"
              />
            </div>

            {/* Device Filter */}
            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="rounded-xl border border-[#282033] bg-[#0B0911] px-3 py-1.5 text-xs text-[#F8F7FF] outline-none focus:border-[#8B5CF6]"
            >
              <option value="all">All Devices</option>
              <option value="desktop">Desktop</option>
              <option value="mobile">Mobile</option>
              <option value="tablet">Tablet</option>
            </select>
          </div>
        </div>

        {filteredRecentVisitors.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#716B7E]">
            No visitor sessions match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#211A2B] text-[#716B7E] uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Device / Browser</th>
                  <th className="py-3 px-3">Landing Page</th>
                  <th className="py-3 px-3">Source / Referrer</th>
                  <th className="py-3 px-3">Pages</th>
                  <th className="py-3 px-3">First Seen</th>
                  <th className="py-3 px-3 text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#211A2B] text-[#F8F7FF]">
                {filteredRecentVisitors.map((s) => (
                  <tr key={s.id} className="hover:bg-[#15121F]/60 transition">
                    <td className="py-3 px-3 font-medium">
                      <span className="mr-1.5">{getCountryFlag(s.country)}</span>
                      {s.city !== 'Unknown' ? `${s.city}, ` : ''}{s.country || 'Unknown'}
                      {s.region !== 'Unknown' && <span className="block text-[10px] text-[#716B7E]">{s.region}</span>}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        {getDeviceIcon(s.device_type)}
                        <span className="capitalize">{s.device_type || 'desktop'}</span>
                        <span className="text-[#716B7E] text-[11px]">• {s.browser || 'Browser'} / {s.os || 'OS'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[#A9A3B8]">
                      {s.landing_page || '/'}
                    </td>
                    <td className="py-3 px-3 text-[#A9A3B8]">
                      {s.utm_source ? (
                        <span className="text-[#8B5CF6]">Campaign ({s.utm_source})</span>
                      ) : s.referrer ? (
                        <span className="truncate max-w-[140px] inline-block">{s.referrer}</span>
                      ) : (
                        'Direct'
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#A855F7]">
                      {s.page_views || 1}
                    </td>
                    <td className="py-3 px-3 text-[#716B7E] font-mono">
                      {formatTimeAgo(s.first_seen_at)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#716B7E]">
                      {s.isOnline ? (
                        <span className="inline-flex items-center gap-1 text-[#8B5CF6] font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" /> Live
                        </span>
                      ) : (
                        formatTimeAgo(s.last_seen_at)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
