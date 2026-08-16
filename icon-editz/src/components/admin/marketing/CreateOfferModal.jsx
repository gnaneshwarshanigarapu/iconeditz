// src/components/admin/marketing/CreateOfferModal.jsx
import React, { useState } from 'react'
import { FiX, FiCheck, FiTag } from 'react-icons/fi'
import { createTargetedCoupon } from '../../../services/marketingApi'

export default function CreateOfferModal({ candidate, onClose, onCreated }) {
  const [discountType, setDiscountType] = useState('percentage') // percentage | fixed
  const [discountValue, setDiscountValue] = useState(10)
  const [minAmount, setMinAmount] = useState(0)
  const [daysValid, setDaysValid] = useState(7)
  const [customCode, setCustomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!candidate) return null

  const handleGenerate = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const expiresAt = new Date(Date.now() + daysValid * 24 * 60 * 60 * 1000).toISOString()
      const payload = {
        offer_name: `Targeted Offer for ${candidate.product_name}`,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_amount: Number(minAmount),
        usage_limit: 1,
        expires_at: expiresAt,
        applicable_product_ids: candidate.product_id ? [candidate.product_id] : [],
        code: customCode.trim(),
      }

      const res = await createTargetedCoupon(payload)
      if (res.success && res.coupon) {
        onCreated(res.coupon)
      } else {
        throw new Error(res.message || 'Failed to create coupon')
      }
    } catch (err) {
      setError(err.message || 'Failed to generate coupon')
    } finally {
      setLoading(false)
    }
  }

  const generatedCodePreview = customCode
    ? customCode.toUpperCase()
    : discountType === 'percentage'
    ? `SAVE${discountValue}-XXXX`
    : `OFF${discountValue}-XXXX`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-[#292033] bg-[#0E0914] p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-[#292033] pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B4DFF]">Offer Generator</span>
            <h3 className="text-lg font-bold text-white mt-0.5">Targeted Offer for {candidate.customer_name}</h3>
          </div>
          <button onClick={onClose} className="rounded-full border border-[#292033] p-1.5 text-[#777080] hover:text-white">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="mt-4 space-y-4">
          {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">{error}</div>}

          {/* Product Summary */}
          <div className="rounded-xl border border-[#292033] bg-[#171021] p-3 text-xs flex justify-between items-center">
            <div>
              <span className="text-[#777080] block text-[10px]">Target Product</span>
              <span className="font-bold text-white">{candidate.product_name}</span>
            </div>
            <div className="text-right">
              <span className="text-[#777080] block text-[10px]">Current Price</span>
              <span className="font-bold text-[#8B4DFF]">₹{candidate.price}</span>
            </div>
          </div>

          {/* Preset Buttons */}
          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Quick Discount Presets</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '10% OFF', type: 'percentage', val: 10 },
                { label: '15% OFF', type: 'percentage', val: 15 },
                { label: '₹50 OFF', type: 'fixed', val: 50 },
                { label: '₹100 OFF', type: 'fixed', val: 100 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setDiscountType(preset.type)
                    setDiscountValue(preset.val)
                  }}
                  className={`py-2 text-xs font-bold rounded-xl border transition ${
                    discountType === preset.type && discountValue === preset.val
                      ? 'border-[#8B4DFF] bg-[#8B4DFF]/20 text-[#8B4DFF]'
                      : 'border-[#292033] bg-[#171021] text-[#B8B2C2] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Discount Type & Value */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full rounded-xl border border-[#292033] bg-[#171021] p-2.5 text-xs text-white outline-none focus:border-[#8B4DFF]"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Discount Value</label>
              <input
                type="number"
                min="1"
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full rounded-xl border border-[#292033] bg-[#171021] p-2.5 text-xs text-white outline-none focus:border-[#8B4DFF]"
              />
            </div>
          </div>

          {/* Validity & Custom Code */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Valid For (Days)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={daysValid}
                onChange={(e) => setDaysValid(e.target.value)}
                className="w-full rounded-xl border border-[#292033] bg-[#171021] p-2.5 text-xs text-white outline-none focus:border-[#8B4DFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1">Custom Code (Optional)</label>
              <input
                type="text"
                placeholder={generatedCodePreview}
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                className="w-full rounded-xl border border-[#292033] bg-[#171021] p-2.5 text-xs text-white outline-none focus:border-[#8B4DFF] font-mono"
              />
            </div>
          </div>

          {/* Code Preview Footer */}
          <div className="rounded-xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/10 p-3 flex justify-between items-center text-xs">
            <span className="text-[#B8B2C2]">Generated Code:</span>
            <span className="font-mono font-bold text-[#8B4DFF] text-sm">{generatedCodePreview}</span>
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
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B4DFF] px-5 py-2 text-xs font-bold text-white hover:bg-[#A66BFF] disabled:opacity-50 transition"
            >
              <FiCheck /> {loading ? 'Creating...' : 'Create Targeted Coupon'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
