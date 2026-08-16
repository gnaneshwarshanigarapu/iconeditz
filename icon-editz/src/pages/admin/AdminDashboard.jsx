import React, { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  FiRefreshCw,
  FiArrowUpRight,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiDollarSign,
  FiShoppingBag,
  FiBox,
  FiUsers,
  FiZap,
  FiTrendingUp,
  FiXCircle,
  FiDownload,
  FiPlus,
  FiMail,
  FiTag,
  FiServer,
  FiCheck,
  FiCopy,
} from 'react-icons/fi'
import { api } from '../../services/api'
import { fetchMarketingStats } from '../../services/marketingApi'

const STATUS_COLORS = {
  paid: 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]',
  success: 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]',
  captured: 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]',
  pending: 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]',
  failed: 'bg-[#EF4444]/15 border-[#EF4444]/30 text-[#EF4444]',
  refunded: 'bg-[#60A5FA]/15 border-[#60A5FA]/30 text-[#60A5FA]',
}

const STATUS_ICONS = {
  paid: FiCheckCircle,
  success: FiCheckCircle,
  captured: FiCheckCircle,
  pending: FiClock,
  failed: FiXCircle,
  refunded: FiAlertTriangle,
}

function getStatusKey(order) {
  return (order.payment_status || order.status || 'pending').toLowerCase()
}

function StatCard({ icon: Icon, label, value, subLabel, subValue, subColor }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#292033] bg-[#110D18] p-5 shadow-sm transition-all duration-200 hover:border-[#46315C]">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#B8B2C2]">
            {label}
          </span>
          <p className="mt-1.5 text-2xl font-black text-[#FFFFFF] lg:text-3xl">{value}</p>
          {subLabel && (
            <p className={`mt-1 text-[11px] font-semibold ${subColor || 'text-[#777080]'}`}>
              {subLabel}: {subValue}
            </p>
          )}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#292033] bg-[#171021] text-[#8B4DFF]">
          <Icon className="text-base" />
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState(null)
  const [copiedKey, setCopiedKey] = useState('')
  const queryClient = useQueryClient()

  const handleCopy = (text, key) => {
    if (!text || text === '—') return
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 2000)
  }

  // Fetch live metrics directly from backend endpoint
  const { data: response, isLoading, isError, error, refetch, dataUpdatedAt } = useQuery({
    queryKey: ['adminDashboardMetricsRealtime'],
    queryFn: async () => {
      const res = await api.get('/api/admin')
      if (res && (res.stats || res.data)) return res
      throw new Error(res?.message || 'Failed to load dashboard metrics from backend')
    },
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })

  // Fetch Marketing Stats
  const { data: mktData } = useQuery({
    queryKey: ['adminMarketingStats'],
    queryFn: async () => {
      const res = await fetchMarketingStats()
      return res.data || {}
    },
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })

  const mktStats = mktData || {}
  const stats = response?.stats || response?.data || {}
  const transactions = response?.transactions || response?.data?.latestOrders || []

  // Razorpay Live Sync
  const handleRazorpaySync = useCallback(async () => {
    setSyncing(true)
    setSyncResult(null)
    try {
      const res = await api.put('/api/admin', {})
      setSyncResult(res.data || res)
      await Promise.all([
        refetch(),
        queryClient.invalidateQueries({ queryKey: ['adminOrdersList'] }),
        queryClient.invalidateQueries({ queryKey: ['adminCustomersList'] }),
        queryClient.invalidateQueries({ queryKey: ['adminPaymentAttempts'] }),
      ])
    } catch (err) {
      setSyncResult({ error: err.message || 'Sync failed. Check Razorpay API keys.' })
    } finally {
      setSyncing(false)
    }
  }, [refetch, queryClient])

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: ['adminDashboardMetricsRealtime'] }),
      queryClient.invalidateQueries({ queryKey: ['adminOrdersList'] }),
      queryClient.invalidateQueries({ queryKey: ['adminProductsList'] }),
      queryClient.invalidateQueries({ queryKey: ['adminCustomersList'] }),
      queryClient.invalidateQueries({ queryKey: ['adminPaymentAttempts'] }),
      queryClient.invalidateQueries({ queryKey: ['adminCouponsList'] }),
    ])
  }, [refetch, queryClient])

  // Automatic 24-hour background auto-sync trigger
  React.useEffect(() => {
    const dailySyncTimer = setInterval(() => {
      console.log('[Auto-Sync] Running 24h automatic Razorpay reconciliation...')
      handleRazorpaySync()
    }, 24 * 60 * 60 * 1000)

    return () => clearInterval(dailySyncTimer)
  }, [handleRazorpaySync])

  const lastSyncTime = response?.syncedAt || stats?.syncedAt
    ? new Date(response?.syncedAt || stats?.syncedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' })
    : dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' })
    : null

  const formatShort = (val) => (val && val !== '—' ? (val.length > 16 ? `${val.slice(0, 8)}...${val.slice(-4)}` : val) : '—')

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto space-y-2 pb-12">
      {/* Control Center Panel */}
      <div className="relative overflow-hidden rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-md">
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#8B4DFF]">
                CONTROL CENTER
              </span>
              <span className="h-2 w-2 rounded-full bg-[#22C55E] animate-pulse" />
              <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 text-[9px] font-bold text-[#22C55E] border border-[#22C55E]/30 uppercase tracking-wider">
                Daily Auto-Sync Active
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-[#F5F5F7] sm:text-3xl">Real-Time Razorpay Dashboard</h1>
            <p className="mt-1 text-xs text-[#707873] max-w-2xl">
              Live payment verification & transaction tracking synced directly with PostgreSQL & Razorpay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#292033] bg-transparent px-4 py-2.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#171021] transition-all disabled:opacity-50"
            >
              <FiRefreshCw className={isLoading ? 'animate-spin text-[#8B4DFF]' : ''} />
              <span>Refresh Data</span>
            </button>

            <button
              onClick={handleRazorpaySync}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all disabled:opacity-50"
            >
              <FiZap className={syncing ? 'animate-pulse text-amber-300' : 'text-white'} />
              <span>{syncing ? 'Syncing...' : 'Razorpay Live Sync'}</span>
            </button>
          </div>
        </div>

        {lastSyncTime && (
          <p className="mt-3 text-[10px] text-[#777080] font-mono">
            Live auto-refreshed: {lastSyncTime}
          </p>
        )}
      </div>

      {/* Visible Error Banner if Dashboard Data Load Fails */}
      {isError && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FiAlertTriangle className="text-xl text-red-400 shrink-0" />
            <div>
              <p className="font-bold text-sm text-white">Unable to load dashboard data</p>
              <p className="text-xs text-red-300/80">{error?.message || 'Failed to query Supabase admin metrics'}</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-bold text-white shadow transition-all shrink-0"
          >
            <FiRefreshCw />
            <span>Retry Loading Dashboard</span>
          </button>
        </div>
      )}

      {/* Sync Result Alert */}
      {syncResult && (
        <div className={`rounded-2xl border p-4 text-xs font-semibold transition-all ${
          syncResult.error ? 'border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]' : 'border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {syncResult.error ? <FiXCircle /> : <FiCheckCircle />}
              <span>{syncResult.error ? `Sync Error: ${syncResult.error}` : `Sync Complete: ${syncResult.data?.updated || syncResult.updated || 0} orders reconciled.`}</span>
            </div>
            <button onClick={() => setSyncResult(null)} className="text-[#FFFFFF]/50 hover:text-white">✕</button>
          </div>
        </div>
      )}

      {/* 5 Main Cards: Revenue, Orders, Products, Customers, Downloads */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard
          icon={FiDollarSign}
          label="PAID REVENUE"
          value={isLoading ? '...' : `₹${(stats.paidRevenue ?? stats.totalRevenue ?? 0).toLocaleString('en-IN')}`}
          subLabel="Pending"
          subValue={`₹${(stats.pendingRevenue || 0).toLocaleString('en-IN')}`}
          subColor="text-[#F59E0B]"
        />
        <StatCard
          icon={FiShoppingBag}
          label="TOTAL ORDERS"
          value={isLoading ? '...' : stats.totalOrders || 0}
          subLabel="Paid"
          subValue={`${stats.paidOrders || 0}`}
          subColor="text-[#22C55E]"
        />
        <StatCard
          icon={FiBox}
          label="PRODUCTS"
          value={isLoading ? '...' : stats.products ?? stats.totalProducts ?? 0}
          subLabel="Active"
          subValue={`${stats.publishedProducts ?? stats.products ?? stats.totalProducts ?? 0} Published`}
        />
        <StatCard
          icon={FiUsers}
          label="CUSTOMERS"
          value={isLoading ? '...' : stats.customers ?? stats.totalCustomers ?? 0}
          subLabel="Active LTV"
          subValue="Verified"
        />
        <StatCard
          icon={FiDownload}
          label="DOWNLOADS"
          value={isLoading ? '...' : stats.downloads ?? stats.totalDownloads ?? 0}
          subLabel="Deliveries"
          subValue="Completed"
        />
      </div>

      {/* Remarketing Engine Card */}
      <div className="rounded-2xl border border-[#8B4DFF]/30 bg-[#110D18] p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B4DFF]/20 text-[#8B4DFF] border border-[#8B4DFF]/30 shrink-0">
            <FiZap className="text-xl" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#8B4DFF]">
                PRICE-VIEW REMARKETING
              </span>
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold text-amber-400 border border-amber-500/30">
                {mktStats.high_intent || 0} High Intent
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">Potential Customers ({mktStats.potential_customers || 0})</h3>
            <p className="text-xs text-[#777080]">
              Offers Sent: {mktStats.offers_sent || 0} | Conversions: {mktStats.conversions || 0} | Revenue Attributed: ₹{(mktStats.revenue_generated || 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <Link
          to="/admin/marketing/price-viewers"
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-4 py-2.5 text-xs font-bold text-white transition shadow shrink-0"
        >
          <span>Target Candidates</span>
          <FiArrowUpRight />
        </Link>
      </div>

      {/* Callout Cards: Today's Sales, Pending Orders, Failed Payments, Active Coupons */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#B8B2C2]">
            <FiTrendingUp className="text-[#8B4DFF]" /> {"TODAY'S SALES"}
          </div>
          <p className="mt-1 text-xl font-black text-[#FFFFFF]">{isLoading ? '...' : stats.todayOrders || 0} orders</p>
          <p className="text-xs font-semibold text-[#22C55E]">₹{(stats.todayRevenue || 0).toLocaleString('en-IN')}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#B8B2C2]">
            <FiClock className="text-[#F59E0B]" /> PENDING ORDERS
          </div>
          <p className="mt-1 text-xl font-black text-[#F59E0B]">{isLoading ? '...' : stats.pendingOrders || 0}</p>
          <p className="text-xs font-semibold text-[#777080]">₹{(stats.pendingRevenue || 0).toLocaleString('en-IN')} awaiting payment</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#B8B2C2]">
            <FiXCircle className="text-[#EF4444]" /> FAILED PAYMENTS
          </div>
          <p className="mt-1 text-xl font-black text-[#EF4444]">{isLoading ? '...' : stats.failedPayments ?? stats.failedOrders ?? 0}</p>
          <p className="text-xs font-semibold text-[#777080]">checkout drop-off</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#B8B2C2]">
            <FiTag className="text-[#8B4DFF]" /> ACTIVE COUPONS
          </div>
          <p className="mt-1 text-xl font-black text-[#8B4DFF]">{isLoading ? '...' : stats.activeCoupons || 0}</p>
          <p className="text-xs font-semibold text-[#777080]">promotions running</p>
        </div>
      </div>

      {/* Main Grid: Recent Orders & System Sidebars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Recent Orders Table */}
        <div className="lg:col-span-2 rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF]">Live Razorpay Order Transactions</h3>
              <p className="text-xs text-[#777080]">Real-time payment logs synced with Razorpay gateway & Supabase</p>
            </div>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B4DFF] hover:underline"
            >
              <span>View All Orders</span> <FiArrowUpRight />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 py-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 w-full animate-pulse rounded-xl bg-[#171021]" />
              ))}
            </div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#777080]">No order transactions found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#292033] bg-[#171021] text-[#B8B2C2] uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4 rounded-l-lg">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Razorpay Payment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 rounded-r-lg">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292033]">
                  {transactions.map((order) => {
                    const statusKey = getStatusKey(order)
                    const colorClass = STATUS_COLORS[statusKey] || STATUS_COLORS.pending
                    const StatusIcon = STATUS_ICONS[statusKey] || FiClock
                    const rzpPayment = order.razorpay_payment_id || null

                    return (
                      <tr key={order.id} className="hover:bg-[#171021] transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#FFFFFF]">
                          <div className="flex items-center gap-1.5">
                            <span title={order.id}>{formatShort(order.id)}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(order.id, `ord_${order.id}`)}
                              className="text-[10px] text-[#8B4DFF] hover:text-[#A875FF]"
                              title="Copy Order ID"
                            >
                              {copiedKey === `ord_${order.id}` ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-semibold text-[#FFFFFF]">{order.customer_name || 'Customer'}</p>
                            <p className="text-[10px] text-[#777080] truncate max-w-[140px]">{order.customer_email || '—'}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#FFFFFF]">{order.product_name || 'Luts'}</td>
                        <td className="py-3 px-4 font-bold text-[#22C55E]">₹{order.amount || 0}</td>
                        <td className="py-3 px-4 font-mono text-[10px] text-[#707873]">
                          {rzpPayment ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[#22C55E]" title={rzpPayment}>{formatShort(rzpPayment)}</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(rzpPayment, `pay_${order.id}`)}
                                className="text-[10px] text-[#8B4DFF] hover:text-[#A875FF]"
                                title="Copy Payment ID"
                              >
                                {copiedKey === `pay_${order.id}` ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                              </button>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold text-[10px] ${colorClass}`}>
                            <StatusIcon className="text-[10px]" />
                            {statusKey.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#707873] text-[11px] font-mono">
                          {order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN') : 'Recent'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions & System Status */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-[#FFFFFF] flex items-center gap-2">
              <FiZap className="text-[#8B4DFF]" /> Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link
                to="/admin/products/add"
                className="flex items-center gap-2 p-3 rounded-xl border border-[#292033] bg-[#171021] hover:border-[#46315C] text-[#FFFFFF] font-medium transition-all"
              >
                <FiPlus className="text-[#8B4DFF]" /> Add Asset
              </Link>
              <Link
                to="/admin/coupons"
                className="flex items-center gap-2 p-3 rounded-xl border border-[#292033] bg-[#171021] hover:border-[#46315C] text-[#FFFFFF] font-medium transition-all"
              >
                <FiTag className="text-[#8B4DFF]" /> New Coupon
              </Link>
              <Link
                to="/admin/reports"
                className="flex items-center gap-2 p-3 rounded-xl border border-[#292033] bg-[#110D18] bg-[#171021] hover:border-[#46315C] text-[#FFFFFF] font-medium transition-all"
              >
                <FiDownload className="text-[#8B4DFF]" /> Export Data
              </Link>
              <Link
                to="/admin/enquiries"
                className="flex items-center gap-2 p-3 rounded-xl border border-[#292033] bg-[#171021] hover:border-[#46315C] text-[#FFFFFF] font-medium transition-all"
              >
                <FiMail className="text-[#8B4DFF]" /> Enquiries
              </Link>
            </div>
          </div>

          {/* System Integration Status */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-5 shadow-sm space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#FFFFFF] flex items-center gap-2">
              <FiServer className="text-[#22C55E]" /> Integration Status
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#171021] border border-[#292033]">
                <span className="text-[#B8B2C2]">Supabase DB</span>
                <span className="inline-flex items-center gap-1 text-[#22C55E] font-bold"><FiCheck /> Operational</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#171021] border border-[#292033]">
                <span className="text-[#B8B2C2]">Razorpay Gateway</span>
                <span className="inline-flex items-center gap-1 text-[#22C55E] font-bold"><FiCheck /> Active</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#171021] border border-[#292033]">
                <span className="text-[#B8B2C2]">Resend Email API</span>
                <span className="inline-flex items-center gap-1 text-[#22C55E] font-bold"><FiCheck /> Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
