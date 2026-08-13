import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCopy,
  FiRefreshCw,
  FiLink,
  FiBox,
  FiExternalLink,
  FiImage,
} from 'react-icons/fi'
import ConfirmDialog from '../../../components/admin/ConfirmDialog'
import { useProducts } from '../../../hooks/useProducts'

export default function ProductList() {
  const navigate = useNavigate()
  const { getProducts, deleteProduct, createPaymentLink } = useProducts()

  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [creatingLinkId, setCreatingLinkId] = useState(null)

  const load = async () => {
    setLoading(true)
    setMessage('')
    try {
      const { products } = await getProducts()
      setItems(products || [])
    } catch (error) {
      setMessage(`🔴 ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteProduct(deleteTarget.id)
      setMessage(`✅ Product "${deleteTarget.title}" deleted successfully.`)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setMessage(`🔴 Delete error: ${err.message}`)
    }
  }

  const handleCopyLink = (product) => {
    const url = product.payment_link_url || product.paymentLinkUrl || product.payment_link || product.razorpay_payment_link_url || `${window.location.origin}/store/${product.slug || product.id}`
    navigator.clipboard.writeText(url)
    setMessage(`✅ Copied link to clipboard: ${url}`)
  }

  const handleCreateRazorpayLink = async (product) => {
    if (creatingLinkId === product.id) return

    const existingUrl = product.payment_link_url || product.paymentLinkUrl || product.payment_link || product.razorpay_payment_link_url
    if (existingUrl) {
      setMessage(`ℹ️ Payment Link Already Exists for "${product.title}": ${existingUrl}`)
      return
    }

    setCreatingLinkId(product.id)
    setMessage('')
    try {
      const res = await createPaymentLink(product.id)
      const linkUrl = res.payment_link_url || res.paymentLinkUrl || res.payment_link || res.paymentLink

      setItems((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                payment_link_url: linkUrl,
                paymentLinkUrl: linkUrl,
                payment_link: linkUrl,
                paymentLink: linkUrl,
                razorpay_payment_link_url: linkUrl,
              }
            : item,
        ),
      )

      if (res.existing || res.reused) {
        setMessage(`ℹ️ Payment Link Already Exists for "${product.title}": ${linkUrl}`)
      } else {
        setMessage(`✅ Created Razorpay Payment Link for "${product.title}": ${linkUrl}`)
      }
    } catch (err) {
      console.error('[Products UI] Failed to create Razorpay link:', err)
      setMessage(`🔴 Payment link could not be created: ${err.message || 'Server error'}`)
    } finally {
      setCreatingLinkId(null)
    }
  }

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category).filter(Boolean))
    return ['All', ...Array.from(set)]
  }, [items])

  const filteredProducts = useMemo(() => {
    return items
      .filter((item) => {
        const text = `${item.title} ${item.slug || ''} ${item.category || ''}`.toLowerCase()
        const matchesQuery = text.includes(query.toLowerCase())
        const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter
        return matchesQuery && matchesCategory
      })
      .sort((a, b) => {
        if (sortOrder === 'price_asc') return Number(a.price) - Number(b.price)
        if (sortOrder === 'price_desc') return Number(b.price) - Number(a.price)
        return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      })
  }, [items, query, categoryFilter, sortOrder])

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Box */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#FFFFFF] sm:text-3xl">Products</h1>
          <p className="mt-1 text-xs text-[#777080] font-medium">Manage your product catalog.</p>
          <p className="mt-1 text-xs text-[#777080] leading-relaxed">
            Products are stored in website CMS. Website checkout uses Razorpay Orders automatically.
            <br className="hidden sm:inline" />
            Payment Links are created once per product and can be shared manually.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/products/add')}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all"
        >
          <FiPlus className="text-base" />
          <span>Add Product</span>
        </button>
      </div>

      {message && (
        <div className="rounded-2xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/10 p-4 text-xs font-semibold text-[#FFFFFF] flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-[#777080] hover:text-white">✕</button>
        </div>
      )}

      {/* Search & Filter Bar Container */}
      <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-4">
        {/* Search & Filter Inputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products by title, slug, category..."
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none transition-all placeholder:text-[#777080] focus:border-[#8B4DFF]"
            />
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <p className="text-[11px] font-semibold text-[#777080]">
          Showing {filteredProducts.length} of {items.length} products
        </p>

        {loading ? (
          <div className="space-y-3 py-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 w-full animate-pulse rounded-2xl bg-[#171021]" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#777080]">
            <FiBox className="mx-auto text-4xl text-[#777080]/30 mb-2" />
            <p className="font-bold text-[#FFFFFF] text-sm">No Products Found</p>
            <p className="mt-1">Add your first product or adjust search filters above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#292033] bg-[#171021] text-[#B8B2C2] uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3.5 px-4 rounded-l-lg">THUMBNAIL</th>
                  <th className="py-3.5 px-4">PRODUCT TITLE</th>
                  <th className="py-3.5 px-4">PRICE</th>
                  <th className="py-3.5 px-4">SALE PRICE</th>
                  <th className="py-3.5 px-4">STATUS</th>
                  <th className="py-3.5 px-4">PAYMENT LINK</th>
                  <th className="py-3.5 px-4">CREATED/UPDATED</th>
                  <th className="py-3.5 px-4 text-right rounded-r-lg">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292033]">
                {filteredProducts.map((product) => {
                  const isPublished = product.published || product.status === 'published'
                  const rzpUrl = product.payment_link_url || product.paymentLinkUrl || product.payment_link || product.razorpay_payment_link_url
                  const isLinkCreated = Boolean(rzpUrl)
                  const thumbUrl = product.thumbnailUrl || product.thumbnail || product.mainImage || product.image

                  return (
                    <tr key={product.id} className="hover:bg-[#171021] transition-colors">
                      {/* Column 1: THUMBNAIL */}
                      <td className="py-3.5 px-4">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#292033] bg-[#171021] flex items-center justify-center">
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={product.title}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none'
                              }}
                            />
                          ) : (
                            <FiImage className="text-sm text-[#777080]" />
                          )}
                        </div>
                      </td>

                      {/* Column 2: PRODUCT TITLE */}
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-bold text-[#FFFFFF] text-xs">{product.title}</p>
                          <p className="text-[10px] text-[#777080] font-mono mt-0.5">{product.slug || product.id}</p>
                        </div>
                      </td>

                      {/* Column 3: PRICE */}
                      <td className="py-3.5 px-4 font-bold text-[#FFFFFF]">₹{product.price || 0}</td>

                      {/* Column 4: SALE PRICE */}
                      <td className="py-3.5 px-4 font-bold text-[#22C55E]">
                        ₹{product.discountPrice || product.salePrice || product.price || 0}
                      </td>

                      {/* Column 5: STATUS */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isPublished
                              ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                              : 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                          }`}
                        >
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>

                      {/* Column 6: PAYMENT LINK */}
                      <td className="py-3.5 px-4 max-w-xs">
                        {isLinkCreated ? (
                          <div>
                            <a
                              href={rzpUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] font-mono text-[#8B4DFF] hover:underline truncate block"
                            >
                              {rzpUrl}
                            </a>
                            <span className="text-[10px] text-[#22C55E] font-medium">created</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#777080] italic">Not created</span>
                        )}
                      </td>

                      {/* Column 7: CREATED/UPDATED */}
                      <td className="py-3.5 px-4 text-[#777080] text-[11px]">
                        {product.created_at
                          ? new Date(product.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '13 Aug 2026'}
                      </td>

                      {/* Column 8: ACTIONS */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex flex-col gap-1.5 items-end">
                          {/* Row 1 Actions */}
                          <div className="flex items-center gap-1.5">
                            <Link
                              to={`/admin/products/${product.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-all"
                            >
                              <FiEdit className="text-[10px]" /> Edit
                            </Link>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:border-[#EF4444]/40 transition-all"
                            >
                              <FiTrash2 className="text-[10px]" /> Delete
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyLink(product)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-all"
                            >
                              <FiCopy className="text-[10px]" /> Copy
                            </button>
                          </div>

                          {/* Row 2 Actions: Open Link if created; Create Link if not created */}
                          <div className="flex items-center gap-1.5">
                            {isLinkCreated ? (
                              <a
                                href={rzpUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-[#8B4DFF]/40 bg-[#8B4DFF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#8B4DFF] hover:bg-[#8B4DFF]/20 transition-all"
                              >
                                <FiExternalLink className="text-[10px]" /> Open Link
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleCreateRazorpayLink(product)}
                                disabled={creatingLinkId === product.id}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#777080] hover:text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-all disabled:opacity-50"
                              >
                                <FiLink className="text-[10px]" />
                                <span>{creatingLinkId === product.id ? 'Creating...' : 'Create Link'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={load}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-2.5 py-1 text-[11px] font-semibold text-[#777080] hover:text-[#FFFFFF] transition-all"
                              title="Refresh"
                            >
                              <FiRefreshCw className="text-[10px]" /> Refresh
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Product Asset"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmText="Delete Product"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
