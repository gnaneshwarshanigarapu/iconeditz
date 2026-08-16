// src/components/admin/marketing/CampaignTargetModal.jsx
import React, { useState } from 'react'
import { FiX, FiSend, FiMessageSquare, FiMail, FiShield, FiAlertCircle } from 'react-icons/fi'
import { sendRemarketingCampaign } from '../../../services/marketingApi'

export default function CampaignTargetModal({ candidate, candidates = [], coupon, onClose, onSent }) {
  const targetList = candidates.length ? candidates : candidate ? [candidate] : []
  const initialChannel = targetList.every((c) => c.whatsapp_opt_in) ? 'whatsapp' : 'email'

  const [channel, setChannel] = useState(initialChannel)
  const [campaignName, setCampaignName] = useState('Price Viewer Offer')
  const [templateText, setTemplateText] = useState(
    `Hi {{customer_name}} 👋\n\nYou recently checked out {{product_name}} on Icon Editz.\n\nWe have a special offer for you:\n{{discount}} OFF!\n\nUse Coupon: {{coupon_code}}\nValid until {{expiry}}.\n\nView Product`
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (targetList.length === 0) return null

  const targetProduct = targetList[0].product_name || 'Icon Editz Preset'
  const originalPrice = targetList[0].price || 0
  const couponCode = coupon?.code || candidate?.last_campaign?.coupon_code || 'SPECIAL10'

  const discountText = coupon
    ? coupon.discount_type === 'percentage'
      ? `${coupon.discount_value}% OFF`
      : `₹${coupon.discount_value} OFF`
    : '10% OFF'

  const discountVal = coupon
    ? coupon.discount_type === 'percentage'
      ? (originalPrice * coupon.discount_value) / 100
      : coupon.discount_value
    : (originalPrice * 10) / 100

  const finalPrice = Math.max(0, originalPrice - discountVal)
  const expiryText = coupon?.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : '7 Days'

  // Safety count check
  const eligibleWhatsApp = targetList.filter((c) => c.whatsapp_opt_in && Boolean(c.customer_phone)).length
  const eligibleEmail = targetList.filter((c) => c.email_opt_in && c.customer_email.includes('@')).length

  const previewCustomer = targetList[0]?.customer_name || 'Creator'
  const previewMessage = templateText
    .replace(/\{\{customer_name\}\}/g, previewCustomer)
    .replace(/\{\{product_name\}\}/g, targetProduct)
    .replace(/\{\{discount\}\}/g, discountText)
    .replace(/\{\{coupon_code\}\}/g, couponCode)
    .replace(/\{\{expiry\}\}/g, expiryText)

  const handleSend = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const payload = {
        campaign_name: campaignName,
        channel,
        product_id: targetList[0]?.product_id || null,
        product_name: targetProduct,
        coupon_id: coupon?.id || null,
        coupon_code: couponCode,
        discount_text: discountText,
        expiry_text: expiryText,
        message_template: templateText,
        recipients: targetList.map((c) => ({
          customer_id: c.customer_id,
          customer_name: c.customer_name,
          customer_email: c.customer_email,
          customer_phone: c.customer_phone,
          whatsapp_opt_in: c.whatsapp_opt_in,
          email_opt_in: c.email_opt_in,
        })),
      }

      const res = await sendRemarketingCampaign(payload)
      if (res.success) {
        onSent(res)
      } else {
        throw new Error(res.message || 'Failed to dispatch campaign')
      }
    } catch (err) {
      setError(err.message || 'Campaign dispatch failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-2xl border border-[#292033] bg-[#0E0914] p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-[#292033] pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B4DFF]">Campaign Execution</span>
            <h3 className="text-lg font-bold text-white mt-0.5">Send Targeted Offer ({targetList.length} Recipients)</h3>
          </div>
          <button onClick={onClose} className="rounded-full border border-[#292033] p-1.5 text-[#777080] hover:text-white">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSend} className="mt-4 space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">{error}</div>}

          {/* Pricing & Offer Summary */}
          <div className="rounded-xl border border-[#292033] bg-[#171021] p-3 text-xs grid grid-cols-4 gap-2 text-center">
            <div>
              <span className="text-[10px] text-[#777080] block">Product</span>
              <span className="font-bold text-white truncate block">{targetProduct}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#777080] block">Current Price</span>
              <span className="font-bold text-[#B8B2C2]">₹{originalPrice}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#777080] block">Discount</span>
              <span className="font-bold text-emerald-400">{discountText}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#777080] block">Final Price</span>
              <span className="font-bold text-[#8B4DFF]">₹{finalPrice}</span>
            </div>
          </div>

          {/* Channel Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Marketing Channel</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setChannel('whatsapp')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition ${
                  channel === 'whatsapp'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                    : 'border-[#292033] bg-[#171021] text-[#B8B2C2]'
                }`}
              >
                <FiMessageSquare className="text-base" /> WhatsApp ({eligibleWhatsApp} Eligible)
              </button>
              <button
                type="button"
                onClick={() => setChannel('email')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition ${
                  channel === 'email'
                    ? 'border-[#8B4DFF] bg-[#8B4DFF]/15 text-[#8B4DFF]'
                    : 'border-[#292033] bg-[#171021] text-[#B8B2C2]'
                }`}
              >
                <FiMail className="text-base" /> Email ({eligibleEmail} Eligible)
              </button>
            </div>
          </div>

          {/* Campaign Name */}
          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Campaign Identifier Name</label>
            <input
              type="text"
              required
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              className="w-full rounded-xl border border-[#292033] bg-[#171021] p-2.5 text-xs text-white outline-none focus:border-[#8B4DFF]"
            />
          </div>

          {/* Template Editor */}
          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Message Template</label>
            <textarea
              rows={4}
              value={templateText}
              onChange={(e) => setTemplateText(e.target.value)}
              className="w-full rounded-xl border border-[#292033] bg-[#171021] p-2.5 text-xs text-white outline-none focus:border-[#8B4DFF] font-mono leading-relaxed"
            />
            <p className="text-[10px] text-[#777080] mt-1">
              Variables: {'{{customer_name}}'}, {'{{product_name}}'}, {'{{discount}}'}, {'{{coupon_code}}'}, {'{{expiry}}'}
            </p>
          </div>

          {/* Live Preview Box */}
          <div>
            <label className="block text-xs font-semibold text-[#777080] uppercase tracking-wider mb-1">Live Message Preview</label>
            <div className="rounded-xl border border-[#292033] bg-[#171021] p-3 text-xs whitespace-pre-wrap text-[#B8B2C2] font-mono">
              {previewMessage}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#292033]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#292033] px-4 py-2 text-xs text-[#B8B2C2] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (channel === 'whatsapp' && !eligibleWhatsApp) || (channel === 'email' && !eligibleEmail)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B4DFF] px-5 py-2 text-xs font-bold text-white hover:bg-[#A66BFF] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <FiSend /> {loading ? 'Dispatching...' : 'Dispatch Campaign'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
