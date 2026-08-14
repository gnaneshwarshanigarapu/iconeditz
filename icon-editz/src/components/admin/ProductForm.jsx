import React, { useState, useRef, useEffect } from 'react'
import {
  FiX,
  FiUpload,
  FiFolder,
  FiTrash2,
  FiPlus,
  FiSave,
  FiImage,
  FiVideo,
  FiExternalLink,
  FiCopy,
  FiCheckCircle,
} from 'react-icons/fi'
import MediaPickerModal from './MediaPickerModal'
import { supabase } from '../../utils/supabase'
import { getPrivateDownloadUrl, getProductPaymentLink } from '../../utils/productFields'

export default function ProductForm({ mode = 'create', initialData = {}, onSubmit, isSubmitting = false, onCancel }) {
  const isEditMode = mode === 'edit' || Boolean(initialData.id)

  const [formData, setFormData] = useState({
    title: initialData.title || initialData.name || '',
    slug: initialData.slug || '',
    category: initialData.category || 'Luts',
    price: initialData.price ?? '',
    sale_price: initialData.salePrice ?? initialData.sale_price ?? initialData.discountPrice ?? initialData.discount_price ?? '',
    description: initialData.description || '',
    privateDownloadUrl: getPrivateDownloadUrl(initialData),
    thumbnail: initialData.thumbnailUrl || initialData.thumbnail || initialData.thumbnail_path || '',
    main_image: initialData.imageUrl || initialData.mainImage || initialData.main_image || initialData.thumbnail || '',
    also_create_razorpay: Boolean(initialData.also_create_razorpay ?? (!getProductPaymentLink(initialData) && mode === 'add')),
    features: Array.isArray(initialData.features) ? initialData.features : [],
    benefits: Array.isArray(initialData.benefits) ? initialData.benefits : [],
    gallery_images: Array.isArray(initialData.galleryImages || initialData.gallery_images || initialData.screenshots)
      ? initialData.galleryImages || initialData.gallery_images || initialData.screenshots
      : [],
    gallery_layout: initialData.galleryLayout || initialData.gallery_layout || 'three-card-grid',
    video_option: initialData.videoType || initialData.video_type || (initialData.demoVideo?.includes('youtube') ? 'youtube' : initialData.demoVideo ? 'direct' : 'none'),
    youtube_url: initialData.youtubeUrl || (initialData.demoVideo?.includes('youtube') ? initialData.demoVideo : ''),
    video_file_url: initialData.videoUrl || (!initialData.demoVideo?.includes('youtube') ? initialData.demoVideo : '') || '',
    video_thumbnail_url: initialData.videoThumbnailUrl || initialData.video_thumbnail_url || '',
    lut_before_image: initialData.beforeImage || initialData.lut_before_image || initialData.before_image || '',
    lut_after_image: initialData.afterImage || initialData.lut_after_image || initialData.after_image || '',
    seo_title: initialData.seoTitle || initialData.seo_title || '',
    seo_description: initialData.seoDescription || initialData.seo_description || initialData.meta_description || '',
    published: initialData.published !== undefined ? Boolean(initialData.published) : true,
    payment_link: initialData.paymentLink || initialData.payment_link || initialData.razorpayPaymentLinkUrl || '',
  })

  const [newFeature, setNewFeature] = useState('')
  const [newBenefit, setNewBenefit] = useState('')
  const [newGalleryUrl, setNewGalleryUrl] = useState('')
  const [pickerTargetField, setPickerTargetField] = useState(null)
  const [notice, setNotice] = useState('')

  const thumbnailRef = useRef(null)
  const mainImageRef = useRef(null)
  const fileDownloadRef = useRef(null)
  const galleryRef = useRef(null)
  const videoFileRef = useRef(null)
  const videoThumbRef = useRef(null)
  const lutBeforeRef = useRef(null)
  const lutAfterRef = useRef(null)

  useEffect(() => {
    if (initialData.id) {
      setFormData({
        title: initialData.title || initialData.name || '',
        slug: initialData.slug || '',
        category: initialData.category || 'Luts',
        price: initialData.price ?? '',
        sale_price: initialData.salePrice ?? initialData.sale_price ?? initialData.discountPrice ?? initialData.discount_price ?? '',
        description: initialData.description || '',
        privateDownloadUrl: getPrivateDownloadUrl(initialData),
        thumbnail: initialData.thumbnailUrl || initialData.thumbnail || initialData.thumbnail_path || '',
        main_image: initialData.imageUrl || initialData.mainImage || initialData.main_image || initialData.thumbnail || '',
        also_create_razorpay: Boolean(initialData.also_create_razorpay ?? !getProductPaymentLink(initialData)),
        features: Array.isArray(initialData.features) ? initialData.features : [],
        benefits: Array.isArray(initialData.benefits) ? initialData.benefits : [],
        gallery_images: Array.isArray(initialData.galleryImages || initialData.gallery_images || initialData.screenshots)
          ? initialData.galleryImages || initialData.gallery_images || initialData.screenshots
          : [],
        gallery_layout: initialData.galleryLayout || initialData.gallery_layout || 'three-card-grid',
        video_option: initialData.videoType || initialData.video_type || (initialData.demoVideo?.includes('youtube') ? 'youtube' : initialData.demoVideo ? 'direct' : 'none'),
        youtube_url: initialData.youtubeUrl || (initialData.demoVideo?.includes('youtube') ? initialData.demoVideo : ''),
        video_file_url: initialData.videoUrl || (!initialData.demoVideo?.includes('youtube') ? initialData.demoVideo : '') || '',
        video_thumbnail_url: initialData.videoThumbnailUrl || initialData.video_thumbnail_url || '',
        lut_before_image: initialData.beforeImage || initialData.lut_before_image || initialData.before_image || '',
        lut_after_image: initialData.afterImage || initialData.lut_after_image || initialData.after_image || '',
        seo_title: initialData.seoTitle || initialData.seo_title || '',
        seo_description: initialData.seoDescription || initialData.seo_description || initialData.meta_description || '',
        published: initialData.published !== undefined ? Boolean(initialData.published) : true,
        payment_link: initialData.paymentLink || initialData.payment_link || initialData.razorpayPaymentLinkUrl || '',
      })
    }
  }, [initialData])

  // Auto slug generator
  const handleTitleChange = (e) => {
    const val = e.target.value
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: prev.slug || val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
    }))
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // Feature list handlers
  const addFeature = () => {
    if (!newFeature.trim()) return
    setFormData((prev) => ({ ...prev, features: [...prev.features, newFeature.trim()] }))
    setNewFeature('')
  }

  const removeFeature = (idx) => {
    setFormData((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== idx) }))
  }

  // Benefit list handlers
  const addBenefit = () => {
    if (!newBenefit.trim()) return
    setFormData((prev) => ({ ...prev, benefits: [...prev.benefits, newBenefit.trim()] }))
    setNewBenefit('')
  }

  const removeBenefit = (idx) => {
    setFormData((prev) => ({ ...prev, benefits: prev.benefits.filter((_, i) => i !== idx) }))
  }

  // Gallery handlers
  const addGalleryUrl = () => {
    if (!newGalleryUrl.trim()) return
    setFormData((prev) => ({ ...prev, gallery_images: [...prev.gallery_images, newGalleryUrl.trim()] }))
    setNewGalleryUrl('')
  }

  const removeGalleryImage = (idx) => {
    setFormData((prev) => ({ ...prev, gallery_images: prev.gallery_images.filter((_, i) => i !== idx) }))
  }

  // File upload handler
  const handleFileUpload = async (e, fieldName) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)
      formDataUpload.append('folder', 'products')

      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formDataUpload,
      })

      if (!res.ok) throw new Error('Upload server error')
      const json = await res.json()
      if (json.data?.url) {
        setValueField(fieldName, json.data.url)
        setNotice(`✅ Uploaded file successfully: ${json.data.url}`)
      }
    } catch (err) {
      setNotice(`🔴 Upload failed: ${err.message}`)
    }
  }

  const handleMultipleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const uploadedUrls = []
    for (const file of files) {
      try {
        const formDataUpload = new FormData()
        formDataUpload.append('file', file)
        formDataUpload.append('folder', 'products')
        const res = await fetch('/api/uploads', { method: 'POST', body: formDataUpload })
        if (res.ok) {
          const json = await res.json()
          if (json.data?.url) uploadedUrls.push(json.data.url)
        }
      } catch {
        // continue
      }
    }

    if (uploadedUrls.length) {
      setFormData((prev) => ({ ...prev, gallery_images: [...prev.gallery_images, ...uploadedUrls] }))
      setNotice(`✅ Added ${uploadedUrls.length} images to product gallery.`)
    }
  }

  const setValueField = (fieldName, val) => {
    setFormData((prev) => ({ ...prev, [fieldName]: val }))
  }

  const handleMediaSelect = (asset) => {
    if (pickerTargetField && asset.url) {
      if (pickerTargetField === 'gallery_images') {
        setFormData((prev) => ({ ...prev, gallery_images: [...prev.gallery_images, asset.url] }))
      } else {
        setValueField(pickerTargetField, asset.url)
      }
      setNotice(`✅ Selected from media library: ${asset.url}`)
    }
    setPickerTargetField(null)
  }

  const handleSubmitForm = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const existingPaymentLink = getProductPaymentLink(initialData)

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between rounded-3xl border border-[#292033] bg-[#110D18] px-8 py-7 shadow-sm">
        <div>
          <span className="text-xs font-semibold text-[#8B4DFF] uppercase tracking-wider">PRODUCTS & ASSETS</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] mt-0.5">
            {isEditMode ? 'Edit Product' : 'Add Product'}
          </h1>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl text-[#777080] hover:text-[#FFFFFF] hover:bg-[#171021]"
          >
            <FiX className="text-2xl" />
          </button>
        )}
      </div>

      {notice && (
        <div className="rounded-2xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/10 p-4 text-xs font-semibold text-[#FFFFFF] flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-[#777080] hover:text-white">✕</button>
        </div>
      )}

      <form onSubmit={handleSubmitForm} className="space-y-6">
        {/* CARD 1: Basic Information */}
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#FFFFFF]">Basic Information</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Product Name *</label>
              <input
                type="text"
                required
                name="title"
                value={formData.title}
                onChange={handleTitleChange}
                placeholder="e.g. Cinematic LUT Pack"
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF] focus:ring-2 focus:ring-[#8B4DFF]/12"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Slug *</label>
              <input
                type="text"
                required
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                className="w-full font-mono rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF] focus:ring-2 focus:ring-[#8B4DFF]/12"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF] focus:ring-2 focus:ring-[#8B4DFF]/12"
              >
                <option value="Luts">Luts</option>
                <option value="Text Pack">Text Pack</option>
                <option value="Psd">Psd</option>
                <option value="Reels">Reels</option>
                <option value="Lyric">Lyric</option>
                <option value="Transitions">Transitions</option>
                <option value="SFX">SFX</option>
                <option value="Courses">Courses</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Price (₹)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="49"
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF] focus:ring-2 focus:ring-[#8B4DFF]/12"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Sale Price (₹)</label>
              <input
                type="number"
                name="sale_price"
                value={formData.sale_price}
                onChange={handleChange}
                placeholder="49"
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF] focus:ring-2 focus:ring-[#8B4DFF]/12"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Description</label>
            <textarea
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Detailed asset description..."
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF] focus:ring-2 focus:ring-[#8B4DFF]/12"
            />
          </div>
        </div>

        {/* CARD 2: Private Paid Download File */}
        <div className="rounded-3xl border border-[#243047] bg-[#111827] p-6 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-[#FFFFFF]">Private Paid Download</h2>
          <p className="text-xs leading-relaxed text-[#93A7C7]">Use this for ZIP files, project files, LUT packs, templates, and paid course materials. Customers can access it only after successful payment.</p>
          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Legacy Download File URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                name="privateDownloadUrl"
                value={formData.privateDownloadUrl}
                onChange={handleChange}
                placeholder="https://..."
                className="flex-1 font-mono rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
              <input
                type="file"
                ref={fileDownloadRef}
                onChange={(e) => handleFileUpload(e, 'privateDownloadUrl')}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileDownloadRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#292033] bg-[#171021] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
              >
                <FiUpload /> Upload Private File
              </button>
            </div>
          </div>
        </div>

        {/* CARD 3 & 4: Thumbnail & Main Product Images */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Thumbnail Image Card */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">Thumbnail Image</h2>
            <div className="space-y-2">
              <input
                type="text"
                name="thumbnail"
                value={formData.thumbnail}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
              <div className="flex flex-wrap gap-2">
                <input
                  type="file"
                  ref={thumbnailRef}
                  onChange={(e) => handleFileUpload(e, 'thumbnail')}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => thumbnailRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
                >
                  <FiUpload /> Upload Image
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTargetField('thumbnail')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
                >
                  <FiFolder /> Media Library
                </button>
                <button
                  type="button"
                  onClick={() => setValueField('thumbnail', formData.main_image)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-[11px] text-[#B8B2C2] hover:text-[#FFFFFF]"
                >
                  Use Main Image
                </button>
              </div>
              {formData.thumbnail && (
                <div className="relative mt-2 rounded-xl border border-[#292033] bg-[#171021] p-2 flex items-center justify-between">
                  <img src={formData.thumbnail} alt="Thumbnail Preview" className="h-16 w-auto object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => setValueField('thumbnail', '')}
                    className="p-1.5 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20"
                  >
                    Clear Image
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Main Product Image Card */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">Main Product Image</h2>
            <div className="space-y-2">
              <input
                type="text"
                name="main_image"
                value={formData.main_image}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
              <div className="flex flex-wrap gap-2">
                <input
                  type="file"
                  ref={mainImageRef}
                  onChange={(e) => handleFileUpload(e, 'main_image')}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => mainImageRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
                >
                  <FiUpload /> Upload Image
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTargetField('main_image')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
                >
                  <FiFolder /> Media Library
                </button>
                <button
                  type="button"
                  onClick={() => setValueField('main_image', formData.thumbnail)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-[11px] text-[#B8B2C2] hover:text-[#FFFFFF]"
                >
                  Use Thumbnail
                </button>
              </div>
              {formData.main_image && (
                <div className="relative mt-2 rounded-xl border border-[#292033] bg-[#171021] p-2 flex items-center justify-between">
                  <img src={formData.main_image} alt="Main Image Preview" className="h-16 w-auto object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => setValueField('main_image', '')}
                    className="p-1.5 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20"
                  >
                    Clear Image
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CARD 5: Razorpay Payment Link Section */}
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-[#FFFFFF]">Razorpay Payment Link</h2>
          {existingPaymentLink ? (
            <div className="rounded-xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/10 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#FFFFFF] flex items-center gap-1.5">
                  <FiCheckCircle className="text-[#22C55E]" /> Payment Link already exists
                </span>
                <span className="text-[10px] font-mono bg-[#22C55E]/20 text-[#22C55E] px-2 py-0.5 rounded-full font-bold">
                  Created
                </span>
              </div>
              <p className="text-xs font-mono text-[#8B4DFF] truncate">{existingPaymentLink}</p>
              <p className="text-[11px] text-[#777080] italic">
                Existing payment link will be reused. Editing this product will not create another Razorpay link.
              </p>
              <div className="flex gap-2 pt-1">
                <a
                  href={existingPaymentLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#8B4DFF]/40 bg-[#8B4DFF]/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B4DFF]/40 transition-all"
                >
                  <FiExternalLink /> Open Link
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(existingPaymentLink)
                    setNotice(`✅ Copied Razorpay link to clipboard!`)
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#8B4DFF]/40"
                >
                  <FiCopy /> Copy Link
                </button>
              </div>
            </div>
          ) : (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="also_create_razorpay"
                checked={formData.also_create_razorpay}
                onChange={handleChange}
                className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
              />
              <span className="text-xs font-semibold text-[#FFFFFF]">Create Razorpay Payment Link after save</span>
            </label>
          )}
        </div>

        {/* CARD 6: Features & Benefits List */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Features */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">Features</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="Add feature item..."
                className="flex-1 rounded-xl border border-[#292033] bg-[#110D18] px-3 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
              />
              <button
                type="button"
                onClick={addFeature}
                className="rounded-xl bg-[#8B4DFF] px-4 py-2 text-xs font-bold text-white hover:bg-[#A66BFF]"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {formData.features.map((feat, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8B4DFF]/30 bg-[#8B4DFF]/15 px-3 py-1 text-xs text-[#FFFFFF]"
                >
                  {feat}
                  <button type="button" onClick={() => removeFeature(idx)} className="text-[#777080] hover:text-[#EF4444]">
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Benefits */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">Benefits</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newBenefit}
                onChange={(e) => setNewBenefit(e.target.value)}
                placeholder="Add benefit item..."
                className="flex-1 rounded-xl border border-[#292033] bg-[#110D18] px-3 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
              />
              <button
                type="button"
                onClick={addBenefit}
                className="rounded-xl bg-[#8B4DFF] px-4 py-2 text-xs font-bold text-white hover:bg-[#A66BFF]"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {formData.benefits.map((ben, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/30 bg-[#22C55E]/15 px-3 py-1 text-xs text-[#22C55E]"
                >
                  {ben}
                  <button type="button" onClick={() => removeBenefit(idx)} className="text-[#777080] hover:text-[#EF4444]">
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* CARD 7: Product Gallery Images & Layout */}
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#FFFFFF]">Product Gallery Images</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Add Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-[#292033] bg-[#110D18] px-3 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
                />
                <button
                  type="button"
                  onClick={addGalleryUrl}
                  className="rounded-xl bg-[#8B4DFF] px-4 py-2 text-xs font-bold text-white hover:bg-[#A66BFF]"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Product Gallery Layout</label>
              <select
                name="gallery_layout"
                value={formData.gallery_layout}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
              >
                <option value="three-card-grid">Three Card Grid</option>
                <option value="two-card-grid">Two Card Grid</option>
                <option value="masonry">Masonry</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="file"
              ref={galleryRef}
              onChange={handleMultipleGalleryUpload}
              accept="image/*"
              multiple
              className="hidden"
            />
            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
            >
              <FiUpload /> Upload Gallery Images
            </button>
            <button
              type="button"
              onClick={() => setPickerTargetField('gallery_images')}
              className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
            >
              <FiFolder /> Select from Media Library
            </button>
          </div>

          {/* Gallery Thumbnails List */}
          {formData.gallery_images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {formData.gallery_images.map((imgUrl, idx) => (
                <div key={idx} className="relative group rounded-xl border border-[#292033] bg-[#171021] p-1.5 overflow-hidden">
                  <img src={imgUrl} alt={`Gallery ${idx}`} className="h-24 w-full object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove gallery image"
                  >
                    <FiTrash2 className="text-xs" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CARD 8: Product Video */}
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#FFFFFF]">Product Video</h2>

          <div className="flex flex-wrap gap-4">
            {['none', 'youtube', 'direct'].map((opt) => (
              <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="video_option"
                  value={opt}
                  checked={formData.video_option === opt}
                  onChange={handleChange}
                  className="h-4 w-4 text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
                />
                <span className="text-xs font-bold text-[#FFFFFF] capitalize">
                  {opt === 'none' ? 'None' : opt === 'youtube' ? 'YouTube Link' : 'Direct Video'}
                </span>
              </label>
            ))}
          </div>

          {formData.video_option === 'youtube' && (
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">YouTube URL</label>
              <input
                type="text"
                name="youtube_url"
                value={formData.youtube_url}
                onChange={handleChange}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full font-mono rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
            </div>
          )}

          {formData.video_option === 'direct' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[#B8B2C2]">Direct Video URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="video_file_url"
                  value={formData.video_file_url}
                  onChange={handleChange}
                  placeholder="https://... or /assets/..."
                  className="flex-1 font-mono rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
                />
                <input
                  type="file"
                  ref={videoFileRef}
                  onChange={(e) => handleFileUpload(e, 'video_file_url')}
                  accept="video/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => videoFileRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-2 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
                >
                  <FiUpload /> Upload Video
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTargetField('video_file_url')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-2 text-xs font-semibold text-[#FFFFFF] hover:border-[#8B4DFF]/50"
                >
                  <FiFolder /> Media Library
                </button>
              </div>
            </div>
          )}

          {formData.video_option !== 'none' && (
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Video Thumbnail URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="video_thumbnail_url"
                  value={formData.video_thumbnail_url}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="flex-1 font-mono rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
                />
                <input
                  type="file"
                  ref={videoThumbRef}
                  onChange={(e) => handleFileUpload(e, 'video_thumbnail_url')}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => videoThumbRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                >
                  <FiUpload /> Upload
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTargetField('video_thumbnail_url')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                >
                  <FiFolder /> Media Library
                </button>
              </div>
            </div>
          )}
        </div>

        {/* CARD 9: LUT Before / After Images */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Before Image */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">LUT Before Image</h2>
            <input
              type="text"
              name="lut_before_image"
              value={formData.lut_before_image}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
            />
            <div className="flex gap-2">
              <input
                type="file"
                ref={lutBeforeRef}
                onChange={(e) => handleFileUpload(e, 'lut_before_image')}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => lutBeforeRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
              >
                <FiUpload /> Upload Image
              </button>
              <button
                type="button"
                onClick={() => setPickerTargetField('lut_before_image')}
                className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
              >
                <FiFolder /> Media Library
              </button>
            </div>
            {formData.lut_before_image && (
              <img src={formData.lut_before_image} alt="Before Preview" className="h-20 w-auto object-cover rounded-lg mt-2" />
            )}
          </div>

          {/* After Image */}
          <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">LUT After Image</h2>
            <input
              type="text"
              name="lut_after_image"
              value={formData.lut_after_image}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#8B4DFF]"
            />
            <div className="flex gap-2">
              <input
                type="file"
                ref={lutAfterRef}
                onChange={(e) => handleFileUpload(e, 'lut_after_image')}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => lutAfterRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
              >
                <FiUpload /> Upload Image
              </button>
              <button
                type="button"
                onClick={() => setPickerTargetField('lut_after_image')}
                className="inline-flex items-center gap-1 rounded-xl border border-[#292033] bg-[#171021] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
              >
                <FiFolder /> Media Library
              </button>
            </div>
            {formData.lut_after_image && (
              <img src={formData.lut_after_image} alt="After Preview" className="h-20 w-auto object-cover rounded-lg mt-2" />
            )}
          </div>
        </div>

        {/* CARD 10: SEO Metadata */}
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#FFFFFF]">SEO Metadata</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">SEO Title</label>
              <input
                type="text"
                name="seo_title"
                value={formData.seo_title}
                onChange={handleChange}
                placeholder="Meta title for Google indexing..."
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">SEO Description</label>
              <textarea
                rows={2}
                name="seo_description"
                value={formData.seo_description}
                onChange={handleChange}
                placeholder="Meta description summary..."
                className="w-full rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
            </div>
          </div>
        </div>

        {/* CARD 11: Publishing Status */}
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#FFFFFF]">Publishing Status</h2>
            <p className="text-xs text-[#777080]">Make this product visible in store catalog immediately.</p>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="published"
              checked={formData.published}
              onChange={handleChange}
              className="h-4 w-4 rounded border-[#292033] bg-[#110D18] text-[#8B4DFF] focus:ring-0 accent-[#8B4DFF]"
            />
            <span className="text-xs font-bold text-[#FFFFFF]">Publish product live</span>
          </label>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#292033]">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 rounded-xl border border-[#292033] bg-[#110D18] text-xs font-semibold text-[#B8B2C2] hover:text-[#FFFFFF]"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] hover:bg-[#22C55E]/90 px-8 py-3 text-xs font-bold text-white shadow-md transition-all disabled:opacity-50"
          >
            <FiSave /> {isSubmitting ? 'Saving Product...' : 'Save Product'}
          </button>
        </div>
      </form>

      {/* Media Picker Modal */}
      {pickerTargetField && (
        <MediaPickerModal
          isOpen={Boolean(pickerTargetField)}
          onClose={() => setPickerTargetField(null)}
          onSelect={handleMediaSelect}
        />
      )}
    </div>
  )
}
