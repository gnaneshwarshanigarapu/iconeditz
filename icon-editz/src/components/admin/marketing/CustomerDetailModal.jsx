// src/components/admin/marketing/CustomerDetailModal.jsx
import React from 'react'
import { FiX, FiCheckCircle, FiClock, FiTag, FiSend, FiShoppingBag, FiShield, FiAlertTriangle } from 'react-icons/fi'

export default function CustomerDetailModal({ candidate, onClose, onCreateOffer, onSendCampaign }) {
  if (!candidate) return null

  const isPurchased = candidate.purchased
  const isAbandoned = candidate.cart_status === 'abandoned'
  const isAdded = candidate.cart_status === 'added'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#292033] bg-[#0E0914] p-6 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#292033] pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B4DFF]">Potential Customer Profile</span>
            <h2 className="text-xl font-bold text-white mt-0.5">{candidate.customer_name}</h2>
            <p className="text-xs text-[#B8B2C2]">{candidate.customer_email}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-[#292033] p-2 text-[#777080] hover:text-white hover:border-[#8B4DFF] transition"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-6 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
          {/* Customer Opt-In & Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#292033] bg-[#171021] p-4">
              <h4 className="text-xs font-bold text-[#777080] uppercase tracking-wider mb-2">Contact Details</h4>
              <p className="text-xs text-white"><strong>Phone:</strong> {candidate.customer_phone || 'Not provided'}</p>
              <p className="text-xs text-white mt-1"><strong>Email:</strong> {candidate.customer_email}</p>
            </div>

            <div className="rounded-xl border border-[#292033] bg-[#171021] p-4">
              <h4 className="text-xs font-bold text-[#777080] uppercase tracking-wider mb-2">Marketing Consent</h4>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className={`h-2.5 w-2.5 rounded-full ${candidate.whatsapp_opt_in ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span className={candidate.whatsapp_opt_in ? 'text-emerald-400 font-semibold' : 'text-rose-400'}>
                    WhatsApp {candidate.whatsapp_opt_in ? 'Opted In' : 'Opted Out / Missing'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className={`h-2.5 w-2.5 rounded-full ${candidate.email_opt_in ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span className={candidate.email_opt_in ? 'text-emerald-400 font-semibold' : 'text-rose-400'}>
                    Email {candidate.email_opt_in ? 'Opted In' : 'Opted Out'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Product View Metrics */}
          <div className="rounded-xl border border-[#292033] bg-[#171021] p-4">
            <h4 className="text-xs font-bold text-[#8B4DFF] uppercase tracking-wider mb-3">Product Interest Activity</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="rounded-lg bg-[#0E0914] p-3 border border-[#292033]">
                <span className="text-[10px] text-[#777080] block">Product</span>
                <span className="text-xs font-bold text-white truncate block" title={candidate.product_name}>{candidate.product_name}</span>
              </div>
              <div className="rounded-lg bg-[#0E0914] p-3 border border-[#292033]">
                <span className="text-[10px] text-[#777080] block">Current Price</span>
                <span className="text-xs font-bold text-[#8B4DFF]">₹{candidate.price}</span>
              </div>
              <div className="rounded-lg bg-[#0E0914] p-3 border border-[#292033]">
                <span className="text-[10px] text-[#777080] block">Views / Intent Score</span>
                <span className="text-xs font-bold text-white">{candidate.view_count} views ({candidate.intent_score} pts)</span>
              </div>
              <div className="rounded-lg bg-[#0E0914] p-3 border border-[#292033]">
                <span className="text-[10px] text-[#777080] block">Purchase Status</span>
                <span className={`text-xs font-bold ${isPurchased ? 'text-emerald-400' : isAbandoned ? 'text-amber-400' : 'text-sky-400'}`}>
                  {isPurchased ? 'Purchased' : isAbandoned ? 'Abandoned Checkout' : isAdded ? 'Added to Cart' : 'Viewed Only'}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[#777080] mt-3">
              First viewed: {new Date(candidate.first_viewed_at).toLocaleString()} | Last viewed: {new Date(candidate.last_viewed_at).toLocaleString()}
            </p>
          </div>

          {/* Previous Campaigns & Coupons */}
          <div className="rounded-xl border border-[#292033] bg-[#171021] p-4">
            <h4 className="text-xs font-bold text-[#777080] uppercase tracking-wider mb-2">Campaign History</h4>
            {candidate.last_campaign ? (
              <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#0E0914] border border-[#292033]">
                <div>
                  <span className="font-bold text-white uppercase">{candidate.last_campaign.channel} Campaign</span>
                  <p className="text-[10px] text-[#777080]">Sent: {new Date(candidate.last_campaign.sent_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#8B4DFF]">{candidate.last_campaign.coupon_code || 'NO CODE'}</span>
                  <span className="block text-[10px] text-emerald-400 uppercase font-semibold">{candidate.last_campaign.status}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#777080]">No previous campaigns sent to this customer.</p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-between border-t border-[#292033] pt-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#292033] px-4 py-2 text-xs font-semibold text-[#B8B2C2] hover:text-white"
          >
            Close
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => onCreateOffer(candidate)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B4DFF]/40 bg-[#8B4DFF]/15 px-4 py-2 text-xs font-bold text-[#8B4DFF] hover:bg-[#8B4DFF]/25 transition"
            >
              <FiTag /> Generate Coupon
            </button>
            <button
              disabled={isPurchased || (!candidate.whatsapp_opt_in && !candidate.email_opt_in)}
              onClick={() => onSendCampaign(candidate)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B4DFF] px-4 py-2 text-xs font-bold text-white hover:bg-[#A66BFF] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <FiSend /> Send Offer Campaign
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
