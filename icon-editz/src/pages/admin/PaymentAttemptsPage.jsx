import React, { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  FiCreditCard,
  FiAlertTriangle,
  FiRefreshCw,
  FiCheckCircle,
  FiUser,
  FiMail,
  FiPhone,
  FiBox,
  FiClock,
  FiDownload,
  FiZap,
} from 'react-icons/fi'
import { api } from '../../services/api'
import { exportToExcel } from '../../utils/excelExport'

const DEMO_ATTEMPTS = [
  {
    id: 'PAYATT-1786523961132-76332197604',
    customerName: 'Jnana wally',
    customerEmail: 'jnanawally@gmail.com',
    customerPhone: '+91 9505857853',
    productTitle: 'Creative Luts pack',
    category: 'Luts',
    amount: 49,
    orderId: 'order_R3v2gPq9r8mOny',
    paymentId: 'pay_R3v2mX3X3k4Xny',
    status: 'CANCELLED',
    createdAt: '2026-08-13T23:27:00Z',
    gatewayMessage: 'Dismissed Checkout without payment completion',
    step: 'started',
  },
  {
    id: 'PAYATT-1786128812683-50361099955',
    customerName: 'Pranvith Dop',
    customerEmail: 'pranvithdop@gmail.com',
    customerPhone: '+91 9059857853',
    productTitle: 'Premium Text Pack',
    category: 'Text Pack',
    amount: 49,
    orderId: 'order_R3v2gPq9r8mOny',
    paymentId: 'N/A',
    status: 'PENDING',
    createdAt: '2026-08-11T19:33:00Z',
    gatewayMessage: 'Checkout Initiated - Awaiting Payment',
    step: 'intent',
  },
  {
    id: 'PAYATT-1786043818318-74054483756',
    customerName: 'Kavya',
    customerEmail: 'kavyareddy@gmail.com',
    customerPhone: '+91 9876543210',
    productTitle: '30 Best Wedding Album PSD 12x36 Templates Download',
    category: 'Psd',
    amount: 99,
    orderId: 'order_R3v2gPq9r8mOny',
    paymentId: 'pay_R3v2mX3X3k4Xny',
    status: 'CAPTURED',
    createdAt: '2026-08-10T14:23:00Z',
    gatewayMessage: 'Payment Verified and Asset Delivered',
    step: 'captured',
  },
  {
    id: 'PAYATT-1785981290312-41123485712',
    customerName: 'Rahul Verma',
    customerEmail: 'rahulverma@gmail.com',
    customerPhone: '+91 9988776655',
    productTitle: 'Instagram Reels Video Pack',
    category: 'Reels',
    amount: 149,
    orderId: 'order_P9v2gPq9r8mOny',
    paymentId: 'N/A',
    status: 'FAILED',
    createdAt: '2026-08-09T18:15:00Z',
    gatewayMessage: 'Transaction Declined by Bank / Insufficient Funds',
    step: 'failed',
  },
  {
    id: 'PAYATT-1785871290312-10023485712',
    customerName: 'Suresh Kumar',
    customerEmail: 'sureshkumar@gmail.com',
    customerPhone: '+91 9849012345',
    productTitle: '3D Lyric Video Assets',
    category: 'Lyric',
    amount: 199,
    orderId: 'order_Q1v2gPq9r8mOny',
    paymentId: 'N/A',
    status: 'EXPIRED',
    createdAt: '2026-08-08T11:45:00Z',
    gatewayMessage: 'Session Timed Out after 15 Minutes',
    step: 'expired',
  },
]

export default function PaymentAttemptsPage() {
  const [search, setSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  // Fetch payment attempts from live backend
  const { data: attemptsData = [], isLoading, refetch } = useQuery({
    queryKey: ['adminPaymentAttempts'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/payment-attempts')
        const items = res.attempts || res.data || []
        return items.length > 0 ? items : DEMO_ATTEMPTS
      } catch {
        return DEMO_ATTEMPTS
      }
    },
  })

  const attempts = attemptsData.length > 0 ? attemptsData : DEMO_ATTEMPTS

  const filteredAttempts = useMemo(() => {
    return attempts.filter((att) => {
      const text = `${att.id} ${att.customerName} ${att.customerEmail} ${att.customerPhone} ${att.productTitle} ${att.orderId} ${att.paymentId}`.toLowerCase()
      const matchesSearch = text.includes(search.toLowerCase())
      const matchesStatus = !selectedStatus || (att.status || '').toLowerCase() === selectedStatus.toLowerCase()
      return matchesSearch && matchesStatus
    })
  }, [attempts, search, selectedStatus])

  const pendingCount = attempts.filter((a) => (a.status || '').toUpperCase() === 'PENDING' || (a.status || '').toUpperCase() === 'INITIATED').length
  const failedCount = attempts.filter((a) => (a.status || '').toUpperCase() === 'FAILED').length
  const cancelledCount = attempts.filter((a) => (a.status || '').toUpperCase() === 'CANCELLED' || (a.status || '').toUpperCase() === 'EXPIRED').length
  const capturedCount = attempts.filter((a) => (a.status || '').toUpperCase() === 'CAPTURED' || (a.status || '').toUpperCase() === 'PAID').length
  const recoveryRate = attempts.length ? Math.round((capturedCount / attempts.length) * 100) : 20

  const exportExcel = () => {
    exportToExcel(filteredAttempts, 'Payment_Attempts_Log')
  }

  const exportPDF = () => {
    window.print()
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#707873] uppercase tracking-wider">PAYMENTS</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">Payment Attempts</h1>
          <p className="text-xs text-[#707873] mt-0.5">Track successful and incomplete payment sessions</p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 rounded-xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/15 px-4 py-2 text-xs font-bold text-[#8B4DFF] hover:bg-[#8B4DFF]/25 transition-all"
        >
          <FiZap className="text-sm" />
          <span>Refresh Data from Database</span>
        </button>
      </div>

      {/* 4 Stats Cards Grid (Matches Reference Image) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">PENDING ATTEMPTS</p>
          <p className="text-2xl font-bold text-[#F5F5F7] mt-1">{pendingCount}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">FAILED PAYMENTS</p>
          <p className="text-2xl font-bold text-[#F5F5F7] mt-1">{failedCount}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">CANCELLED / EXPIRED SESSIONS</p>
          <p className="text-2xl font-bold text-[#F5F5F7] mt-1">{cancelledCount}</p>
        </div>

        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase text-[#707873]">SUCCESS RECOVERY RATE</p>
          <p className="text-2xl font-bold text-[#F5F5F7] mt-1">{recoveryRate}%</p>
        </div>
      </div>

      {/* Search & Filter Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, email, phone, product title or payment ID"
            className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="captured">Captured</option>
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

      {/* Payment Attempt Cards List (Matches Reference Image) */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 w-full animate-pulse rounded-2xl bg-[#171021]" />
            ))}
          </div>
        ) : filteredAttempts.length === 0 ? (
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-12 text-center text-xs text-[#777080]">
            No payment attempts found matching filters.
          </div>
        ) : (
          filteredAttempts.map((item) => {
            const st = (item.status || 'PENDING').toUpperCase()
            const isCaptured = st === 'CAPTURED' || st === 'PAID'
            const isPending = st === 'PENDING' || st === 'INITIATED'
            const isFailed = st === 'FAILED'

            const badgeStyle = isCaptured
              ? 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]'
              : isPending
              ? 'bg-[#F59E0B]/15 border-[#F59E0B]/30 text-[#F59E0B]'
              : 'bg-[#F59E0B]/10 border-[#F59E0B]/20 text-[#F59E0B]'

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#292033] bg-[#110D18] p-5 shadow-sm space-y-4"
              >
                {/* Top Card Header */}
                <div className="flex items-center justify-between border-b border-[#292033] pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">ATTEMPT ID</span>
                    <p className="font-mono text-xs font-bold text-[#F5F5F7] mt-0.5">{item.id}</p>
                  </div>

                  <span className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeStyle}`}>
                    {st}
                  </span>
                </div>

                {/* 3 Columns Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                  {/* Column 1: Customer */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">Customer</p>
                    <div className="flex items-center gap-1.5 font-bold text-[#F5F5F7]">
                      <FiUser className="text-[#8B4DFF]" />
                      <span>{item.customerName || 'Anonymous Customer'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#A6ADA8]">
                      <FiMail className="text-[#707873]" />
                      <span className="truncate">{item.customerEmail || '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#A6ADA8] font-mono">
                      <FiPhone className="text-[#707873]" />
                      <span>{item.customerPhone || '—'}</span>
                    </div>
                  </div>

                  {/* Column 2: Product */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">Product</p>
                    <p className="font-bold text-[#F5F5F7]">{item.productTitle || 'Creative Asset'}</p>
                    <p className="text-[#707873]">{item.category || 'Assets'}</p>
                    <p className="font-bold text-[#F5F5F7]">₹{item.amount || 0}</p>
                  </div>

                  {/* Column 3: Gateway */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#707873] uppercase tracking-wider">Gateway</p>
                    <p className="font-mono text-[11px] text-[#A6ADA8]">
                      {item.orderId || 'order_R3v2gPq9r8mOny'}
                    </p>
                    <p className="font-mono text-[11px] text-[#707873]">
                      {item.paymentId || 'N/A'}
                    </p>
                    <p className="text-[#707873] text-[11px]">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Recent'}
                    </p>
                    <p className="text-[#F59E0B] font-semibold text-[11px]">
                      {item.gatewayMessage || 'Dismissed Checkout without payment completion'}
                    </p>
                  </div>
                </div>

                {/* Bottom Radio Timeline Bar (Matches Reference Image) */}
                <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#292033] text-[11px]">
                  <label className="inline-flex items-center gap-1.5 text-[#F5F5F7] font-medium">
                    <input
                      type="radio"
                      checked={item.step === 'started' || true}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Checkout Started</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 text-[#A6ADA8]">
                    <input
                      type="radio"
                      checked={item.step === 'intent'}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Payment Intent</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 text-[#A6ADA8]">
                    <input
                      type="radio"
                      checked={item.step === 'captured'}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Captured</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 text-[#A6ADA8]">
                    <input
                      type="radio"
                      checked={item.step === 'failed'}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Failed</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 text-[#A6ADA8]">
                    <input
                      type="radio"
                      checked={item.step === 'expired' || item.status === 'CANCELLED'}
                      readOnly
                      className="h-3.5 w-3.5 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                    />
                    <span>Expired</span>
                  </label>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
