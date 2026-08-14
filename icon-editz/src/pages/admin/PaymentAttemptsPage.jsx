import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  FiZap,
  FiUser,
  FiMail,
  FiPhone,
  FiDownload,
  FiCopy,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiAlertTriangle,
  FiCreditCard,
} from 'react-icons/fi'
import { api } from '../../services/api'
import { exportToExcel } from '../../utils/excelExport'

export default function PaymentAttemptsPage() {
  const [search, setSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [copiedKey, setCopiedKey] = useState('')

  const handleCopy = (text, key) => {
    if (!text || text === '—') return
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 2000)
  }

  // Fetch payment attempts from backend
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['adminPaymentAttempts', page, limit, selectedStatus, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(selectedStatus ? { status: selectedStatus } : {}),
        ...(search ? { search } : {}),
      })
      const res = await api.get(`/api/payment-attempts?${params.toString()}`)
      return res
    },
  })

  const attempts = data?.attempts || data?.data || []
  const metrics = data?.metrics || {
    pendingCount: 0,
    failedCount: 0,
    cancelledCount: 0,
    capturedCount: 0,
    recoveryRate: 0,
  }
  const total = data?.total || 0
  const totalPages = data?.totalPages || 1

  const handleSearchChange = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const handleStatusChange = (e) => {
    setSelectedStatus(e.target.value)
    setPage(1)
  }

  const handleLimitChange = (e) => {
    setLimit(Number(e.target.value))
    setPage(1)
  }

  const exportExcel = () => {
    exportToExcel(attempts, 'Payment_Attempts_Log')
  }

  const exportPDF = () => {
    window.print()
  }

  const startRecord = total === 0 ? 0 : (page - 1) * limit + 1
  const endRecord = Math.min(total, page * limit)

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#707873] uppercase tracking-wider">PAYMENTS</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Payment Attempts</h1>
          <p className="text-xs text-[#707873] mt-0.5">Track verified payments and incomplete checkout sessions</p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/15 px-4 py-2.5 text-xs font-bold text-[#8B4DFF] hover:bg-[#8B4DFF]/25 transition-all shadow-sm"
        >
          <FiZap className="text-sm" />
          <span>Refresh Database</span>
        </button>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">PENDING ATTEMPTS</p>
          <p className="text-2xl font-bold text-[#F59E0B] mt-1">{metrics.pendingCount}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">FAILED PAYMENTS</p>
          <p className="text-2xl font-bold text-[#EF4444] mt-1">{metrics.failedCount}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">CANCELLED / EXPIRED</p>
          <p className="text-2xl font-bold text-[#A6ADA8] mt-1">{metrics.cancelledCount}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">SUCCESS RECOVERY RATE</p>
          <p className="text-2xl font-bold text-[#22C55E] mt-1">{metrics.recoveryRate}%</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by customer, email, phone, product, or Payment/Order ID..."
            className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedStatus}
            onChange={handleStatusChange}
            className="rounded-xl border border-[#292033] bg-[#110D18] px-3.5 py-2.5 text-xs font-semibold text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
          >
            <option value="">All Statuses</option>
            <option value="captured">Captured / Success</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={exportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 px-3.5 py-2.5 text-xs font-semibold text-[#22C55E] hover:bg-[#22C55E]/20 transition-all"
          >
            <FiDownload /> Export Excel
          </button>

          <button
            type="button"
            onClick={exportPDF}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/20 transition-all"
          >
            <FiDownload /> Export PDF
          </button>
        </div>
      </div>

      {/* Attempts List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-44 w-full animate-pulse rounded-2xl bg-[#171021]" />
            ))}
          </div>
        ) : attempts.length === 0 ? (
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-12 text-center text-xs text-[#777080]">
            No payment attempts found matching the current filters.
          </div>
        ) : (
          attempts.map((item) => {
            const st = (item.status || 'PENDING').toUpperCase()
            const isCaptured = st === 'CAPTURED' || st === 'PAID'
            const isPending = st === 'PENDING' || st === 'AUTHORIZED'
            const isFailed = st === 'FAILED'

            const badgeStyle = isCaptured
              ? 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]'
              : isPending
              ? 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]'
              : isFailed
              ? 'bg-[#EF4444]/15 border-[#EF4444]/30 text-[#EF4444]'
              : 'bg-[#707873]/15 border-[#707873]/30 text-[#A6ADA8]'

            const formatShort = (val) => (val && val !== '—' ? (val.length > 18 ? `${val.slice(0, 10)}...${val.slice(-6)}` : val) : '—')

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#292033] bg-[#110D18] p-5 shadow-sm space-y-4 transition-all hover:border-[#8B4DFF]/30"
              >
                {/* Top Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#292033] pb-3 gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">ORDER ID:</span>
                    <code className="font-mono text-xs font-bold text-[#F5F5F7] bg-black/40 px-2 py-0.5 rounded border border-white/5" title={item.orderId}>
                      {formatShort(item.orderId)}
                    </code>
                    {item.orderId && item.orderId !== '—' && (
                      <button
                        type="button"
                        onClick={() => handleCopy(item.orderId, `order_${item.id}`)}
                        className="text-[10px] text-[#8B4DFF] hover:text-[#A875FF] transition-colors inline-flex items-center gap-1"
                        title="Copy Order ID"
                      >
                        {copiedKey === `order_${item.id}` ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                      </button>
                    )}
                  </div>

                  <span className={`inline-flex items-center self-start sm:self-auto rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeStyle}`}>
                    {st}
                  </span>
                </div>

                {/* 3 Columns Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                  {/* Column 1: Customer Profile */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">Customer Profile</p>
                    <div className="flex items-center gap-1.5 font-bold text-[#F5F5F7]">
                      <FiUser className="text-[#8B4DFF] shrink-0" />
                      <span className="truncate">{item.customerName || 'Anonymous Customer'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#A6ADA8]">
                      <FiMail className="text-[#707873] shrink-0" />
                      <span className="truncate" title={item.customerEmail}>{item.customerEmail || '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#A6ADA8] font-mono">
                      <FiPhone className="text-[#707873] shrink-0" />
                      <span>{item.customerPhone || '—'}</span>
                    </div>
                  </div>

                  {/* Column 2: Product & Pricing */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">Product & Price</p>
                    <p className="font-bold text-[#F5F5F7] leading-snug">{item.productTitle || 'Creative Asset'}</p>
                    <p className="text-[#707873] text-[11px]">{item.category || 'Assets'}</p>
                    <p className="font-bold text-[#22C55E] text-sm">₹{item.amount || 0}</p>
                  </div>

                  {/* Column 3: Gateway & Identifiers */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">Gateway & Identifiers</p>
                    
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="text-[#707873]">Razorpay Order:</span>
                      <code className="font-mono text-[#A6ADA8] bg-black/30 px-1.5 py-0.5 rounded text-[10px]" title={item.razorpayOrderId}>
                        {formatShort(item.razorpayOrderId)}
                      </code>
                      {item.razorpayOrderId && item.razorpayOrderId !== '—' && (
                        <button
                          type="button"
                          onClick={() => handleCopy(item.razorpayOrderId, `rzp_ord_${item.id}`)}
                          className="text-[10px] text-[#8B4DFF] hover:text-[#A875FF]"
                        >
                          {copiedKey === `rzp_ord_${item.id}` ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="text-[#707873]">Payment ID:</span>
                      <code className="font-mono text-[#22C55E] bg-black/30 px-1.5 py-0.5 rounded text-[10px]" title={item.paymentId}>
                        {formatShort(item.paymentId)}
                      </code>
                      {item.paymentId && item.paymentId !== '—' && (
                        <button
                          type="button"
                          onClick={() => handleCopy(item.paymentId, `rzp_pay_${item.id}`)}
                          className="text-[10px] text-[#8B4DFF] hover:text-[#A875FF]"
                        >
                          {copiedKey === `rzp_pay_${item.id}` ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-[#707873]">
                      <span>Method: <strong className="text-[#F5F5F7] uppercase">{item.paymentMethod || '—'}</strong></span>
                      <span>•</span>
                      <span>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Recent'}
                      </span>
                    </div>

                    {isFailed && (
                      <p className="text-[#EF4444] font-semibold text-[11px] flex items-center gap-1">
                        <FiAlertTriangle className="shrink-0" />
                        <span>{item.gatewayMessage || 'Payment Failed / Timed Out'}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Radio Timeline Bar */}
                <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#292033] text-[11px]">
                  <label className="inline-flex items-center gap-1.5 text-[#F5F5F7] font-medium">
                    <input
                      type="radio"
                      checked={true}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Checkout Started</span>
                  </label>

                  <label className={`inline-flex items-center gap-1.5 ${item.step === 'intent' || isCaptured ? 'text-[#F5F5F7]' : 'text-[#707873]'}`}>
                    <input
                      type="radio"
                      checked={item.step === 'intent' || isCaptured}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Payment Intent</span>
                  </label>

                  <label className={`inline-flex items-center gap-1.5 ${isCaptured ? 'text-[#22C55E] font-bold' : 'text-[#707873]'}`}>
                    <input
                      type="radio"
                      checked={isCaptured}
                      readOnly
                      className="h-3.5 w-3.5 text-[#22C55E] focus:ring-0 accent-[#22C55E]"
                    />
                    <span>Captured</span>
                  </label>

                  <label className={`inline-flex items-center gap-1.5 ${isFailed ? 'text-[#EF4444] font-bold' : 'text-[#707873]'}`}>
                    <input
                      type="radio"
                      checked={isFailed}
                      readOnly
                      className="h-3.5 w-3.5 text-[#EF4444] focus:ring-0 accent-[#EF4444]"
                    />
                    <span>Failed</span>
                  </label>

                  <label className={`inline-flex items-center gap-1.5 ${item.step === 'expired' ? 'text-[#A6ADA8]' : 'text-[#707873]'}`}>
                    <input
                      type="radio"
                      checked={item.step === 'expired'}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Expired / Cancelled</span>
                  </label>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Pagination Bar */}
      {total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[#292033] bg-[#110D18] p-4 text-xs">
          <div className="text-[#707873]">
            Showing <strong className="text-[#F5F5F7]">{startRecord}</strong>–<strong className="text-[#F5F5F7]">{endRecord}</strong> of <strong className="text-[#F5F5F7]">{total}</strong> attempts
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[#707873]">Per page:</span>
              <select
                value={limit}
                onChange={handleLimitChange}
                className="rounded-lg border border-[#292033] bg-[#171021] px-2 py-1 text-xs text-[#F5F5F7] outline-none focus:border-[#8B4DFF]"
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-[#292033] bg-[#171021] text-[#F5F5F7] hover:border-[#8B4DFF] disabled:opacity-40 disabled:hover:border-[#292033]"
                title="Previous Page"
              >
                <FiChevronLeft className="text-base" />
              </button>

              <span className="px-2 font-bold text-[#F5F5F7]">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg border border-[#292033] bg-[#171021] text-[#F5F5F7] hover:border-[#8B4DFF] disabled:opacity-40 disabled:hover:border-[#292033]"
                title="Next Page"
              >
                <FiChevronRight className="text-base" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
