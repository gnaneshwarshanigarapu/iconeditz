import React, { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  FiTag,
  FiPlus,
  FiTrash2,
  FiEdit,
  FiCheckCircle,
  FiXCircle,
  FiPercent,
  FiDollarSign,
  FiList,
  FiCheckSquare,
  FiSave,
  FiRotateCcw,
  FiSearch,
  FiBox,
  FiLayers,
  FiX,
  FiArrowLeft,
  FiCheck,
} from 'react-icons/fi'
import DataFilterBar from '../../components/admin/DataFilterBar'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { supabase } from '../../utils/supabase'

export default function CouponsPage() {
  const [activeView, setActiveView] = useState('create') // 'create' or 'list'
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [saveNotice, setSaveNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Selection box filter search
  const [productSearch, setProductSearch] = useState('')
  const [categorySearch, setCategorySearch] = useState('')

  const initialForm = {
    offer_name: 'Flat 50% Off',
    code: 'FLAT50',
    description: 'Get 50% off on eligible products for a limited time.',
    admin_notes: 'Promotional coupon for selected campaign. Review usage before extending validity.',
    discount_value: 50,
    max_discount: 499,
    min_amount: '',
    usage_limit: 100,
    usage_limit_per_customer: 100,
    discount_type: 'percentage',
    applies_to: 'specific_products', // 'all_products', 'specific_products', 'specific_categories'
    applicable_product_ids: [],
    applicable_categories: [],
    active_immediately: true,
    first_purchase_only: false,
    new_customers_only: false,
    exclude_free_products: false,
    exclude_sale_products: false,
    allow_stacking: false,
  }

  const [formData, setFormData] = useState(initialForm)

  // Fetch existing coupons from Supabase
  const { data: coupons = [], isLoading, refetch } = useQuery({
    queryKey: ['adminCouponsList'],
    queryFn: async () => {
      const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
      return data || []
    },
  })

  // Fetch available products catalog for selection
  const {
    data: productsList = [],
    isLoading: isProductsLoading,
    isError: isProductsError,
    refetch: refetchProducts,
  } = useQuery({
    queryKey: ['adminProductsSelectionList'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('[Coupons Products Query Error]', error.message)
        throw error
      }

      return (data || []).map((p) => ({
        ...p,
        discountPrice: p.discount_price ?? p.discountPrice ?? p.price,
        thumbnail: p.thumbnail_path || p.thumbnail || p.main_image || '/assets/images/og-icon-editz.png',
      }))
    },
  })

  // Available unique categories
  const categoriesList = useMemo(() => {
    const set = new Set(productsList.map((p) => p.category).filter(Boolean))
    return Array.from(set)
  }, [productsList])

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleEdit = (coupon) => {
    setEditingId(coupon.id)
    setFormData({
      offer_name: coupon.offer_name || '',
      code: coupon.code || '',
      description: coupon.description || '',
      admin_notes: coupon.admin_notes || '',
      discount_value: coupon.discount_value || coupon.discount_percentage || 10,
      max_discount: coupon.max_discount || '',
      min_amount: coupon.min_amount || coupon.min_cart_amount || '',
      usage_limit: coupon.usage_limit || coupon.total_usage_limit || '',
      usage_limit_per_customer: coupon.usage_limit_per_customer || 1,
      discount_type: coupon.discount_type || 'percentage',
      applies_to: coupon.applies_to || 'all_products',
      applicable_product_ids: coupon.applicable_product_ids || [],
      applicable_categories: coupon.applicable_categories || [],
      active_immediately: coupon.active_immediately !== false,
      first_purchase_only: Boolean(coupon.first_purchase_only),
      new_customers_only: Boolean(coupon.new_customers_only),
      exclude_free_products: Boolean(coupon.exclude_free_products),
      exclude_sale_products: Boolean(coupon.exclude_sale_products),
      allow_stacking: Boolean(coupon.allow_stacking),
    })
    setActiveView('create')
  }

  const handleSaveCoupon = async (e) => {
    e.preventDefault()
    setSaveNotice('')

    if (!formData.code || !formData.code.trim()) {
      setSaveNotice('🔴 Please enter a valid coupon code.')
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        offer_name: formData.offer_name,
        code: formData.code.trim().toUpperCase(),
        description: formData.description,
        admin_notes: formData.admin_notes,
        discount_type: formData.discount_type,
        discount_value: Number(formData.discount_value) || 0,
        discount_percentage: formData.discount_type === 'percentage' ? Number(formData.discount_value) || 0 : null,
        max_discount: formData.max_discount ? Number(formData.max_discount) : null,
        min_amount: formData.min_amount ? Number(formData.min_amount) : 0,
        usage_limit: formData.usage_limit ? Number(formData.usage_limit) : null,
        usage_limit_per_customer: Number(formData.usage_limit_per_customer) || 1,
        applies_to: formData.applies_to,
        applicable_product_ids: formData.applicable_product_ids,
        applicable_categories: formData.applicable_categories,
        active_immediately: formData.active_immediately,
        first_purchase_only: formData.first_purchase_only,
        new_customers_only: formData.new_customers_only,
        exclude_free_products: formData.exclude_free_products,
        exclude_sale_products: formData.exclude_sale_products,
        allow_stacking: formData.allow_stacking,
        updated_at: new Date().toISOString(),
      }

      if (editingId) {
        const { error } = await supabase.from('coupons').update(payload).eq('id', editingId)
        if (error) throw error
        setSaveNotice(`✅ Coupon offer "${payload.code}" updated successfully!`)
      } else {
        const { error } = await supabase.from('coupons').insert([{ ...payload, created_at: new Date().toISOString() }])
        if (error) throw error
        setSaveNotice(`✅ Coupon offer "${payload.code}" created successfully!`)
      }

      refetch()
      setEditingId(null)
      setFormData(initialForm)
      setActiveView('list')
    } catch (err) {
      setSaveNotice(`🔴 Error saving coupon: ${err.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCoupon = async () => {
    if (!deleteTarget) return
    try {
      const { error } = await supabase.from('coupons').delete().eq('id', deleteTarget.id)
      if (error) throw error
      setSaveNotice(`✅ Coupon "${deleteTarget.code}" deleted.`)
      setDeleteTarget(null)
      refetch()
    } catch (err) {
      setSaveNotice(`🔴 Delete error: ${err.message}`)
    }
  }

  // Filtered product selection
  const filteredProductsSelection = useMemo(() => {
    return productsList.filter((p) =>
      `${p.title} ${p.category}`.toLowerCase().includes(productSearch.toLowerCase()),
    )
  }, [productsList, productSearch])

  // Filtered categories selection
  const filteredCategoriesSelection = useMemo(() => {
    return categoriesList.filter((cat) => cat.toLowerCase().includes(categorySearch.toLowerCase()))
  }, [categoriesList, categorySearch])

  const toggleProductSelection = (productId) => {
    const current = formData.applicable_product_ids || []
    if (current.includes(productId)) {
      handleChange(
        'applicable_product_ids',
        current.filter((id) => id !== productId),
      )
    } else {
      handleChange('applicable_product_ids', [...current, productId])
    }
  }

  const toggleCategorySelection = (cat) => {
    const current = formData.applicable_categories || []
    if (current.includes(cat)) {
      handleChange(
        'applicable_categories',
        current.filter((c) => c !== cat),
      )
    } else {
      handleChange('applicable_categories', [...current, cat])
    }
  }

  const selectAllVisibleProducts = () => {
    const visibleIds = filteredProductsSelection.map((p) => p.id)
    const current = new Set(formData.applicable_product_ids || [])
    visibleIds.forEach((id) => current.add(id))
    handleChange('applicable_product_ids', Array.from(current))
  }

  const clearProductSelection = () => {
    handleChange('applicable_product_ids', [])
  }

  const selectAllVisibleCategories = () => {
    const visibleCats = filteredCategoriesSelection
    const current = new Set(formData.applicable_categories || [])
    visibleCats.forEach((c) => current.add(c))
    handleChange('applicable_categories', Array.from(current))
  }

  const clearCategorySelection = () => {
    handleChange('applicable_categories', [])
  }

  // Filtered list table coupons
  const filteredCoupons = useMemo(() => {
    return coupons.filter(
      (c) =>
        (c.code || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.offer_name || '').toLowerCase().includes(search.toLowerCase()),
    )
  }, [coupons, search])

  const selectedCount =
    formData.applies_to === 'specific_products'
      ? (formData.applicable_product_ids || []).length
      : formData.applies_to === 'specific_categories'
      ? (formData.applicable_categories || []).length
      : 0

  const inputClass =
    'w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none transition-all placeholder:text-[#777080] focus:border-[#8B4DFF]'
  const labelClass = 'mb-1.5 block text-xs font-semibold text-[#B8B2C2]'

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto pb-12">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#707873]">Coupons & Offers</span>
          <h2 className="text-2xl font-bold text-[#F5F5F7]">
            {activeView === 'create' ? (editingId ? 'Edit coupon' : 'Create coupon') : 'All Coupons'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeView === 'create') {
              setActiveView('list')
            } else {
              setEditingId(null)
              setFormData(initialForm)
              setActiveView('create')
            }
          }}
          className="text-xs font-semibold text-[#8B4DFF] hover:text-[#A66BFF] transition-colors"
        >
          {activeView === 'create' ? 'Back to coupons' : '+ Create New Coupon'}
        </button>
      </div>

      {saveNotice && (
        <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4 text-xs font-semibold text-[#22C55E]">
          {saveNotice}
        </div>
      )}

      {/* CREATE / EDIT FORM VIEW */}
      {activeView === 'create' && (
        <form
          onSubmit={handleSaveCoupon}
          className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-5 text-xs"
        >
          {/* Row 1: Offer name & Coupon code */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Offer name</label>
              <input
                type="text"
                placeholder="Flat 50% Off"
                value={formData.offer_name}
                onChange={(e) => handleChange('offer_name', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Coupon code *</label>
              <input
                type="text"
                required
                placeholder="FLAT50"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                className={`${inputClass} font-mono uppercase font-bold text-[#F5F5F7]`}
              />
            </div>
          </div>

          {/* Row 2: Description */}
          <div>
            <label className={labelClass}>Description</label>
            <input
              type="text"
              placeholder="Get 50% off on eligible products for a limited time."
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Row 3: Internal admin notes */}
          <div>
            <label className={labelClass}>Internal admin notes</label>
            <input
              type="text"
              placeholder="Promotional coupon for selected campaign. Review usage before extending validity."
              value={formData.admin_notes}
              onChange={(e) => handleChange('admin_notes', e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Row 4: Discount percentage & Maximum discount */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                {formData.discount_type === 'percentage' ? 'Discount percentage' : 'Discount amount (₹)'}
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.discount_value}
                onChange={(e) => handleChange('discount_value', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Maximum discount (₹)</label>
              <input
                type="number"
                step="1"
                placeholder="499"
                value={formData.max_discount}
                onChange={(e) => handleChange('max_discount', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 5: Minimum cart amount & Total usage limit */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Minimum cart amount (₹)</label>
              <input
                type="number"
                step="1"
                placeholder="0"
                value={formData.min_amount}
                onChange={(e) => handleChange('min_amount', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Total usage limit</label>
              <input
                type="number"
                step="1"
                placeholder="100"
                value={formData.usage_limit}
                onChange={(e) => handleChange('usage_limit', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 6: Usage limit per customer & Discount type */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Usage limit per customer</label>
              <input
                type="number"
                step="1"
                value={formData.usage_limit_per_customer}
                onChange={(e) => handleChange('usage_limit_per_customer', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Discount type</label>
              <select
                value={formData.discount_type}
                onChange={(e) => handleChange('discount_type', e.target.value)}
                className={inputClass}
              >
                <option value="percentage">Percentage discount</option>
                <option value="fixed">Fixed amount discount</option>
                <option value="free_shipping">Free shipping</option>
              </select>
            </div>
          </div>

          {/* Row 7: Applies to (with selection counter) */}
          <div>
            <label className={labelClass}>
              Applies to ({selectedCount} selected)
            </label>
            <select
              value={formData.applies_to}
              onChange={(e) => handleChange('applies_to', e.target.value)}
              className={inputClass}
            >
              <option value="all_products">All products</option>
              <option value="specific_products">Selected products</option>
              <option value="specific_categories">Selected categories</option>
            </select>
          </div>

          {/* DYNAMIC PRODUCT SELECTION BOX (Matches Reference Image Exactly) */}
          {formData.applies_to === 'specific_products' && (
            <div className="rounded-2xl border border-[#292033] bg-[#171021] p-4 space-y-3">
              {/* Header & Quick Action Links */}
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#FFFFFF]">Select products</h4>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-[#8B4DFF]">
                  <button
                    type="button"
                    onClick={selectAllVisibleProducts}
                    className="hover:text-[#A66BFF] transition-colors"
                  >
                    Select all visible
                  </button>
                  <button
                    type="button"
                    onClick={clearProductSelection}
                    className="hover:text-[#A66BFF] transition-colors"
                  >
                    Clear selection
                  </button>
                </div>
              </div>

              {/* Inner Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products by title..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] outline-none placeholder:text-[#777080] focus:border-[#8B4DFF]"
                />
              </div>

              {/* Selected Pills */}
              {(formData.applicable_product_ids || []).length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-[#B8B2C2]">
                    Selected products ({(formData.applicable_product_ids || []).length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(formData.applicable_product_ids || []).map((id) => {
                      const prod = productsList.find((p) => p.id === id)
                      const title = prod?.title || id
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#8B4DFF]/30 bg-[#8B4DFF]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]"
                        >
                          {title}
                          <button
                            type="button"
                            onClick={() => toggleProductSelection(id)}
                            className="text-[#B8B2C2] hover:text-[#EF4444]"
                          >
                            <FiX className="text-[10px]" />
                          </button>
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Scrollable Product List */}
              <div className="max-h-60 overflow-y-auto space-y-1 pr-1 divide-y divide-[#292033]">
                {isProductsLoading ? (
                  <div className="py-6 text-center text-xs text-[#777080]">Loading products...</div>
                ) : isProductsError ? (
                  <div className="py-6 text-center text-xs text-rose-400 flex flex-col items-center gap-1">
                    <span>Unable to load products.</span>
                    <button
                      type="button"
                      onClick={() => refetchProducts()}
                      className="text-[#8B4DFF] underline hover:text-[#A66BFF]"
                    >
                      Retry
                    </button>
                  </div>
                ) : productsList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#777080]">No products available</div>
                ) : filteredProductsSelection.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#777080]">
                    No products found matching your search.
                  </div>
                ) : (
                  filteredProductsSelection.map((product) => {
                    const isSelected = (formData.applicable_product_ids || []).includes(product.id)

                    return (
                      <div
                        key={product.id}
                        onClick={() => toggleProductSelection(product.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#110D18]' : 'hover:bg-[#110D18]/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
                          />
                          <img
                            src={product.thumbnail || '/assets/images/og-icon-editz.png'}
                            alt=""
                            className="h-9 w-9 rounded-lg object-cover border border-[#292033]"
                          />
                          <div>
                            <p className="font-bold text-[#F5F5F7] text-xs">{product.title}</p>
                            <p className="text-[10px] text-[#707873]">{product.category || 'General'}</p>
                          </div>
                        </div>

                        <span className="font-bold text-[#22C55E] text-xs">
                          ₹{product.discountPrice || product.price || 0}
                        </span>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* DYNAMIC CATEGORY SELECTION BOX */}
          {formData.applies_to === 'specific_categories' && (
            <div className="rounded-2xl border border-[#292033] bg-[#171021] p-4 space-y-3">
              {/* Header & Quick Actions */}
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#FFFFFF]">Select categories</h4>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-[#8B4DFF]">
                  <button
                    type="button"
                    onClick={selectAllVisibleCategories}
                    className="hover:text-[#A66BFF] transition-colors"
                  >
                    Select all visible
                  </button>
                  <button
                    type="button"
                    onClick={clearCategorySelection}
                    className="hover:text-[#A66BFF] transition-colors"
                  >
                    Clear selection
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] outline-none placeholder:text-[#777080] focus:border-[#8B4DFF]"
                />
              </div>

              {/* Scrollable List */}
              <div className="max-h-52 overflow-y-auto space-y-1 pr-1 divide-y divide-[#292033]">
                {isProductsLoading ? (
                  <div className="py-6 text-center text-xs text-[#777080]">Loading categories...</div>
                ) : categoriesList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#777080]">No categories available</div>
                ) : filteredCategoriesSelection.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#777080]">
                    No categories found matching your search.
                  </div>
                ) : (
                  filteredCategoriesSelection.map((cat) => {
                    const isSelected = (formData.applicable_categories || []).includes(cat)

                    return (
                      <div
                        key={cat}
                        onClick={() => toggleCategorySelection(cat)}
                        className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#110D18]' : 'hover:bg-[#110D18]/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
                          />
                          <span className="font-bold text-[#FFFFFF] text-xs">{cat}</span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* Checkboxes Grid (Matches Reference Image) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#FFFFFF] select-none">
              <input
                type="checkbox"
                checked={formData.active_immediately}
                onChange={(e) => handleChange('active_immediately', e.target.checked)}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
              />
              Active immediately
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#FFFFFF] select-none">
              <input
                type="checkbox"
                checked={formData.first_purchase_only}
                onChange={(e) => handleChange('first_purchase_only', e.target.checked)}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
              />
              First purchase only
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#FFFFFF] select-none">
              <input
                type="checkbox"
                checked={formData.new_customers_only}
                onChange={(e) => handleChange('new_customers_only', e.target.checked)}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
              />
              New customers only
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2 border-t border-[#292033]">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#FFFFFF] select-none">
              <input
                type="checkbox"
                checked={formData.exclude_free_products}
                onChange={(e) => handleChange('exclude_free_products', e.target.checked)}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
              />
              Exclude free products
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#FFFFFF] select-none">
              <input
                type="checkbox"
                checked={formData.exclude_sale_products}
                onChange={(e) => handleChange('exclude_sale_products', e.target.checked)}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
              />
              Exclude sale products
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#FFFFFF] select-none">
              <input
                type="checkbox"
                checked={formData.allow_stacking}
                onChange={(e) => handleChange('allow_stacking', e.target.checked)}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] accent-[#8B4DFF]"
              />
              Allow coupon stacking
            </label>
          </div>

          {/* Save Button (Matches Reference Image) */}
          <div className="pt-4 border-t border-[#292033]">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] hover:bg-[#22C55E]/90 px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all disabled:opacity-50"
            >
              <FiCheck className="text-base" />
              <span>{isSubmitting ? 'Saving Coupon...' : 'Save Coupon'}</span>
            </button>
          </div>
        </form>
      )}

      {/* LIST TABLE VIEW */}
      {activeView === 'list' && (
        <div className="flex flex-col gap-4">
          <DataFilterBar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search offer name or coupon code..."
            actionButtonText="Create Offer"
            onActionClick={() => {
              setEditingId(null)
              setFormData(initialForm)
              setActiveView('create')
            }}
          />

          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#FFFFFF]">Active & Promotional Discount Coupons</h3>
                <p className="text-xs text-[#777080]">Manage active discount rules, usage logs, and status triggers</p>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-8">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-14 w-full animate-pulse rounded-xl bg-[#171021]" />
                ))}
              </div>
            ) : filteredCoupons.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#777080]">
                {'No discount coupons found. Click "Create Offer" above to create your first coupon!'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#292033] bg-[#171021] text-[#B8B2C2] uppercase text-[10px] tracking-wider">
                      <th className="py-3.5 px-4 rounded-l-lg">Offer / Code</th>
                      <th className="py-3.5 px-4">Type</th>
                      <th className="py-3.5 px-4">Value</th>
                      <th className="py-3.5 px-4">Applies To</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right rounded-r-lg">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292033]">
                    {filteredCoupons.map((coupon) => {
                      const isPct = (coupon.discount_type || 'percentage') === 'percentage'
                      const valStr = isPct
                        ? `${coupon.discount_value || coupon.discount_percentage || 0}% OFF`
                        : `₹${coupon.discount_value || coupon.discount_amount || 0} OFF`

                      const appliesText =
                        coupon.applies_to === 'specific_products'
                          ? `${(coupon.applicable_product_ids || []).length} Products`
                          : coupon.applies_to === 'specific_categories'
                          ? `${(coupon.applicable_categories || []).length} Categories`
                          : 'All Products'

                      return (
                        <tr key={coupon.id || coupon.code} className="hover:bg-[#171021] transition-colors">
                          <td className="py-3.5 px-4">
                            <div>
                              <p className="font-mono font-bold text-[#22C55E] text-sm">{coupon.code}</p>
                              <p className="text-[#777080] text-[11px] font-semibold">{coupon.offer_name || 'General Offer'}</p>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-[#B8B2C2] uppercase font-medium">
                            {coupon.discount_type || 'percentage'}
                          </td>

                          <td className="py-3.5 px-4 font-bold text-[#FFFFFF]">{valStr}</td>

                          <td className="py-3.5 px-4 text-[#B8B2C2] font-semibold text-[11px]">
                            <span className="rounded-lg bg-[#171021] border border-[#292033] px-2.5 py-1">
                              {appliesText}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold text-[10px] ${
                                coupon.active_immediately !== false && coupon.status !== 'draft'
                                  ? 'bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E]'
                                  : 'bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#F59E0B]'
                              }`}
                            >
                              <FiCheckCircle className="text-[10px]" />{' '}
                              {coupon.active_immediately !== false && coupon.status !== 'draft' ? 'ACTIVE' : 'DRAFT'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(coupon)}
                                className="p-1.5 rounded-lg bg-[#171021] border border-[#292033] text-[#FFFFFF] hover:border-[#8B4DFF]/40"
                                title="Edit Offer"
                              >
                                <FiEdit />
                              </button>

                              <button
                                type="button"
                                onClick={() => setDeleteTarget(coupon)}
                                className="p-1.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/20"
                                title="Delete Offer"
                              >
                                <FiTrash2 />
                              </button>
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
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Coupon Offer"
        message={`Are you sure you want to delete coupon code "${deleteTarget?.code}"? This cannot be undone.`}
        confirmText="Delete Coupon"
        onConfirm={handleDeleteCoupon}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
