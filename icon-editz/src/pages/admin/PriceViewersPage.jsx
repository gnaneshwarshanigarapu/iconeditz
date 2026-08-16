// src/pages/admin/PriceViewersPage.jsx
import React, { useEffect, useState } from 'react'
import {
  FiUsers,
  FiSearch,
  FiFilter,
  FiZap,
  FiTag,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiRefreshCw,
  FiMessageSquare,
  FiMail,
} from 'react-icons/fi'
import { fetchPriceViewers } from '../../services/marketingApi'
import CustomerDetailModal from '../../components/admin/marketing/CustomerDetailModal'
import CreateOfferModal from '../../components/admin/marketing/CreateOfferModal'
import CampaignTargetModal from '../../components/admin/marketing/CampaignTargetModal'

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Candidates' },
  { id: 'high_intent', label: 'High Intent' },
  { id: 'unpurchased', label: 'Viewed but Not Purchased' },
  { id: 'checkout_abandoned', label: 'Checkout Abandoned' },
  { id: 'coupon_eligible', label: 'Coupon Eligible' },
  { id: 'whatsapp_opted_in', label: 'WhatsApp Opted-In' },
  { id: 'email_opted_in', label: 'Email Opted-In' },
]

export default function PriceViewersPage() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState([])
  const [activeCustomer, setActiveCustomer] = useState(null)
  const [offerCandidate, setOfferCandidate] = useState(null)
  const [campaignCandidate, setCampaignCandidate] = useState(null)
  const [bulkCampaign, setBulkCampaign] = useState(false)
  const [createdCoupon, setCreatedCoupon] = useState(null)
  const [notice, setNotice] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await fetchPriceViewers({ filter, search })
      setCandidates(res.data || res.candidates || [])
    } catch (err) {
      console.error('[Price Viewers Error]', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [filter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    loadData()
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === candidates.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(candidates.map((c) => c.id))
    }
  }

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id))
    } else {
      setSelectedIds([...selectedIds, id])
    }
  }

  const selectedCandidates = candidates.filter((c) => selectedIds.includes(c.id))

  return (
    <div className="space-[#171021] space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-2xl border border-[#292033] bg-[#0E0914] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#8B4DFF]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8B4DFF] border border-[#8B4DFF]/30">
              Customer Remarketing Engine
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white mt-1">Potential Customers</h1>
          <p className="text-xs text-[#B8B2C2] mt-0.5">
            Identify price viewers and high-intent visitors. Target eligible candidates with automated WhatsApp & Email offers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-xs font-semibold text-[#B8B2C2] hover:text-white hover:border-[#8B4DFF] transition"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Refresh List
          </button>
          {selectedIds.length > 0 && (
            <button
              onClick={() => setBulkCampaign(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B4DFF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#A66BFF] transition shadow-lg"
            >
              <FiSend /> Target {selectedIds.length} Selected
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-400 flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-emerald-400 hover:text-white"><FiRefreshCw /></button>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                filter === f.id
                  ? 'bg-[#171021] text-[#8B4DFF] border border-[#8B4DFF]/40 shadow-sm'
                  : 'text-[#777080] hover:text-white hover:bg-[#110D18]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative min-w-[260px]">
          <FiSearch className="absolute left-3.5 top-3 text-[#777080] text-xs" />
          <input
            type="text"
            placeholder="Search candidate, email, or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#292033] bg-[#110D18] pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-[#8B4DFF] placeholder:text-[#777080]"
          />
        </form>
      </div>

      {/* Candidates Data Table */}
      <div className="rounded-2xl border border-[#292033] bg-[#0E0914] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#292033] bg-[#171021] text-[#777080] uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="p-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === candidates.length}
                    onChange={toggleSelectAll}
                    className="rounded border-[#292033] bg-[#110D18] text-[#8B4DFF]"
                  />
                </th>
                <th className="p-4">Customer</th>
                <th className="p-4">Opt-In Consent</th>
                <th className="p-4">Product Viewed</th>
                <th className="p-4">Price</th>
                <th className="p-4">Views / Intent Score</th>
                <th className="p-4">Status</th>
                <th className="p-4">Last Offer / Code</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292033]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-[#777080]">
                    Loading potential customer candidates...
                  </td>
                </tr>
              ) : candidates.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-[#777080]">
                    No potential candidates match the selected filter.
                  </td>
                </tr>
              ) : (
                candidates.map((c) => {
                  const isChecked = selectedIds.includes(c.id)
                  const isPurchased = c.purchased
                  const isAbandoned = c.cart_status === 'abandoned'

                  return (
                    <tr key={c.id} className="hover:bg-[#110D18]/80 transition">
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelect(c.id)}
                          className="rounded border-[#292033] bg-[#110D18] text-[#8B4DFF]"
                        />
                      </td>

                      {/* Customer Name & Email */}
                      <td className="p-4">
                        <div className="font-bold text-white">{c.customer_name}</div>
                        <div className="text-[11px] text-[#777080]">{c.customer_email}</div>
                      </td>

                      {/* Consent Badges */}
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold w-fit ${
                              c.whatsapp_opt_in
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-[#171021] text-[#777080] border border-[#292033]'
                            }`}
                          >
                            <FiMessageSquare className="text-[10px]" /> WhatsApp {c.whatsapp_opt_in ? 'Yes' : 'No'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold w-fit ${
                              c.email_opt_in
                                ? 'bg-[#8B4DFF]/15 text-[#8B4DFF] border border-[#8B4DFF]/30'
                                : 'bg-[#171021] text-[#777080] border border-[#292033]'
                            }`}
                          >
                            <FiMail className="text-[10px]" /> Email {c.email_opt_in ? 'Yes' : 'No'}
                          </span>
                        </div>
                      </td>

                      {/* Product Name */}
                      <td className="p-4 font-semibold text-white truncate max-w-[180px]" title={c.product_name}>
                        {c.product_name}
                      </td>

                      {/* Price */}
                      <td className="p-4 font-bold text-[#8B4DFF]">₹{c.price}</td>

                      {/* View Count & Intent Score */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{c.view_count} views</span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                              c.intent_score >= 40
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                : 'bg-[#171021] text-[#B8B2C2]'
                            }`}
                          >
                            {c.intent_score} pts
                          </span>
                        </div>
                        <div className="text-[10px] text-[#777080] mt-0.5">
                          Last: {new Date(c.last_viewed_at).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Purchase Status */}
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isPurchased
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : isAbandoned
                              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                              : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                          }`}
                        >
                          {isPurchased ? 'Purchased' : isAbandoned ? 'Checkout Abandoned' : 'Viewed Only'}
                        </span>
                      </td>

                      {/* Last Campaign Code */}
                      <td className="p-4">
                        {c.last_campaign ? (
                          <div>
                            <span className="font-mono font-bold text-[#8B4DFF] block">{c.last_campaign.coupon_code || 'SENT'}</span>
                            <span className="text-[10px] text-[#777080] capitalize">{c.last_campaign.channel} • {c.last_campaign.status}</span>
                          </div>
                        ) : (
                          <span className="text-[#777080] text-[11px]">No offers sent</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => setActiveCustomer(c)}
                          className="p-2 rounded-lg border border-[#292033] bg-[#171021] text-[#B8B2C2] hover:text-white hover:border-[#8B4DFF] transition"
                          title="View Customer Details"
                        >
                          <FiEye />
                        </button>
                        <button
                          onClick={() => setOfferCandidate(c)}
                          className="p-2 rounded-lg border border-[#8B4DFF]/40 bg-[#8B4DFF]/15 text-[#8B4DFF] hover:bg-[#8B4DFF]/30 transition"
                          title="Create Coupon"
                        >
                          <FiTag />
                        </button>
                        <button
                          disabled={isPurchased || (!c.whatsapp_opt_in && !c.email_opt_in)}
                          onClick={() => setCampaignCandidate(c)}
                          className="p-2 rounded-lg bg-[#8B4DFF] text-white hover:bg-[#A66BFF] disabled:opacity-30 disabled:cursor-not-allowed transition"
                          title={isPurchased ? 'Customer already purchased' : 'Send Campaign'}
                        >
                          <FiSend />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {activeCustomer && (
        <CustomerDetailModal
          candidate={activeCustomer}
          onClose={() => setActiveCustomer(null)}
          onCreateOffer={(cand) => {
            setActiveCustomer(null)
            setOfferCandidate(cand)
          }}
          onSendCampaign={(cand) => {
            setActiveCustomer(null)
            setCampaignCandidate(cand)
          }}
        />
      )}

      {/* Create Offer Modal */}
      {offerCandidate && (
        <CreateOfferModal
          candidate={offerCandidate}
          onClose={() => setOfferCandidate(null)}
          onCreated={(coupon) => {
            setCreatedCoupon(coupon)
            setOfferCandidate(null)
            setCampaignCandidate(offerCandidate)
            setNotice(`✨ Targeted coupon "${coupon.code}" created successfully! Now set message template.`)
          }}
        />
      )}

      {/* Campaign Dispatch Modal */}
      {(campaignCandidate || bulkCampaign) && (
        <CampaignTargetModal
          candidate={campaignCandidate}
          candidates={bulkCampaign ? selectedCandidates : []}
          coupon={createdCoupon}
          onClose={() => {
            setCampaignCandidate(null)
            setBulkCampaign(false)
            setCreatedCoupon(null)
          }}
          onSent={(res) => {
            setCampaignCandidate(null)
            setBulkCampaign(false)
            setCreatedCoupon(null)
            setSelectedIds([])
            setNotice(`🎉 Campaign dispatched to ${res.sentCount} recipients!`)
            loadData()
          }}
        />
      )}
    </div>
  )
}
