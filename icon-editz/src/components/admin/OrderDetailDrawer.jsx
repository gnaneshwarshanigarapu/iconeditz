import React, { useState } from 'react'
import {
  FiX,
  FiUser,
  FiCreditCard,
  FiDownload,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiChevronDown,
  FiChevronUp,
  FiPrinter,
  FiBox,
} from 'react-icons/fi'

export default function OrderDetailDrawer({ order, onClose }) {
  const [showJson, setShowJson] = useState(false)

  if (!order) return null

  const isPaid =
    (order.payment_status || order.status || '').toUpperCase() === 'PAID' ||
    (order.payment_status || order.status || '').toUpperCase() === 'SUCCESS' ||
    (order.payment_status || order.status || '').toUpperCase() === 'CAPTURED'

  const items = order.order_items || [
    {
      id: order.id,
      product_name: order.product_name || 'Creative Asset',
      quantity: 1,
      unit_price: Number(order.amount || 0),
      total_price: Number(order.amount || 0),
    },
  ]

  const customerName = order.customer_name || 'Customer'
  const customerEmail = order.customer_email || order.user_email || order.email || ''
  const customerPhone = order.customer_phone || '—'
  const dateStr = order.created_at ? new Date(order.created_at).toLocaleString('en-IN') : 'Recent'

  const printInvoice = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl border border-[#242D28] bg-[#101613] p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#242D28] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#F5F5F7]">Order Details #{order.order_id || order.razorpay_order_id || order.id}</h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  isPaid
                    ? 'bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E]'
                    : 'bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#F59E0B]'
                }`}
              >
                {isPaid ? <FiCheckCircle /> : <FiClock />}
                {isPaid ? 'PAID' : 'PENDING'}
              </span>
            </div>
            <p className="text-xs text-[#707873] mt-0.5">Purchased on {dateStr}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={printInvoice}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3 py-1.5 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50"
            >
              <FiPrinter /> Print Invoice
            </button>
            <button onClick={onClose} className="p-1.5 text-[#707873] hover:text-[#F5F5F7]">
              <FiX className="text-xl" />
            </button>
          </div>
        </div>

        {/* Customer & Billing Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
          {/* Customer Info */}
          <div className="rounded-xl bg-[#151C18] p-4 border border-[#242D28] space-y-2">
            <div className="flex items-center gap-2 text-[#F5F5F7] font-bold text-sm">
              <FiUser className="text-[#8B4DFF]" /> Customer Profile
            </div>
            <p className="font-bold text-[#F5F5F7] text-sm">{customerName}</p>
            <p className="text-[#A6ADA8]">Email: <span className="text-[#F5F5F7]">{customerEmail}</span></p>
            <p className="text-[#A6ADA8]">Phone: <span className="text-[#F5F5F7] font-mono">{customerPhone}</span></p>
          </div>

          {/* Billing Summary */}
          <div className="rounded-xl bg-[#151C18] p-4 border border-[#242D28] space-y-2">
            <div className="flex items-center gap-2 text-[#F5F5F7] font-bold text-sm">
              <FiCreditCard className="text-[#22C55E]" /> Gateway & Billing
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#A6ADA8]">Total Paid:</span>
              <span className="font-bold text-[#22C55E] text-base">₹{order.amount || order.total_amount || 0}</span>
            </div>
            <p className="text-[#A6ADA8]">Method: <span className="text-[#F5F5F7] font-semibold">{order.payment_method || 'Razorpay UPI'}</span></p>
            <p className="text-[#A6ADA8]">Razorpay Order ID: <span className="text-[#F5F5F7] font-mono">{order.razorpay_order_id || 'N/A'}</span></p>
            <p className="text-[#A6ADA8]">Razorpay Payment ID: <span className="text-[#F5F5F7] font-mono">{order.razorpay_payment_id || 'N/A'}</span></p>
          </div>
        </div>

        {/* Purchased Products Table (Normalized Order Items) */}
        <div className="rounded-xl bg-[#151C18] p-4 border border-[#242D28] space-y-3">
          <div className="flex items-center gap-2 text-[#F5F5F7] font-bold text-sm">
            <FiBox className="text-[#8B4DFF]" /> Purchased Products ({items.length} item{items.length > 1 ? 's' : ''})
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#242D28] text-[#A6ADA8] uppercase text-[10px]">
                  <th className="py-2 px-3">Product Name</th>
                  <th className="py-2 px-3">Quantity</th>
                  <th className="py-2 px-3">Unit Price</th>
                  <th className="py-2 px-3">Total Price</th>
                  <th className="py-2 px-3 text-right">Download Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242D28]">
                {items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#101613]">
                    <td className="py-2.5 px-3 font-semibold text-[#F5F5F7]">
                      {item.products?.title || item.product_name || 'Creative Asset'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#707873]">{item.quantity || 1}</td>
                    <td className="py-2.5 px-3 text-[#A6ADA8]">₹{item.unit_price || item.total_price || order.amount}</td>
                    <td className="py-2.5 px-3 font-bold text-[#22C55E]">₹{item.total_price || order.amount}</td>
                    <td className="py-2.5 px-3 text-right">
                      {isPaid ? (
                        <a
                          href={order.download_link || item.products?.zip_path || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#8B4DFF]/15 border border-[#8B4DFF]/30 px-2.5 py-1 text-[11px] font-bold text-[#8B4DFF] hover:bg-[#8B4DFF]/25"
                        >
                          <FiDownload /> Download ZIP
                        </a>
                      ) : (
                        <span className="text-[11px] text-[#F59E0B] font-mono">Payment Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Timeline of Payment Events */}
        <div className="rounded-xl bg-[#151C18] p-4 border border-[#242D28] space-y-3">
          <div className="flex items-center gap-2 text-[#F5F5F7] font-bold text-sm">
            <FiClock className="text-[#60A5FA]" /> Payment & Delivery Event Timeline
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              <span className="text-[#F5F5F7] font-semibold">Order Created:</span>
              <span className="text-[#707873]">{dateStr}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`h-2 w-2 rounded-full ${isPaid ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'}`} />
              <span className="text-[#F5F5F7] font-semibold">Payment Status:</span>
              <span className={isPaid ? 'text-[#22C55E] font-bold' : 'text-[#F59E0B] font-bold'}>
                {isPaid ? 'Payment Captured (PAID)' : 'Checkout Initiated / Pending'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`h-2 w-2 rounded-full ${isPaid ? 'bg-[#22C55E]' : 'bg-[#707873]'}`} />
              <span className="text-[#F5F5F7] font-semibold">Asset Delivery Email:</span>
              <span className="text-[#707873]">{isPaid ? `Delivered to ${customerEmail}` : 'Awaiting Payment'}</span>
            </div>
          </div>
        </div>

        {/* Accordion Raw Gateway Response Payload */}
        <div className="rounded-xl bg-[#151C18] border border-[#242D28] overflow-hidden">
          <button
            onClick={() => setShowJson(!showJson)}
            className="w-full flex items-center justify-between p-4 text-xs font-bold text-[#F5F5F7] hover:bg-[#101613]"
          >
            <span>Inspect Gateway Payload & Response</span>
            {showJson ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          {showJson && (
            <div className="p-4 bg-[#101613] border-t border-[#242D28] font-mono text-[11px] text-[#22C55E] max-h-48 overflow-y-auto">
              <pre>{JSON.stringify(order, null, 2)}</pre>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  )
}
