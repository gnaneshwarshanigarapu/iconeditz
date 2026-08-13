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
  FiTag,
  FiCheckSquare,
  FiLayers,
} from 'react-icons/fi'
import MediaPickerModal from './MediaPickerModal'
import { supabase } from '../../utils/supabase'

export default function ProductForm({ initialData = {}, onSubmit, isSubmitting = false, onCancel }) {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Luts',
    price: '',
    sale_price: '',
    description: '',
    download_url: '',
    thumbnail: '',
    main_image: '',
    also_create_razorpay: false,
    features: ['Instant Download ZIP', 'Professional Color Preset'],
    benefits: ['Fast Workflow', 'High Resolution Output'],
    gallery_images: [],
    gallery_layout: 'grid',
    video_option: 'none',
    youtube_url: '',
    video_file_url: '',
    lut_before_image: '',
    lut_after_image: '',
    seo_title: '',
    seo_description: '',
    published: true,
    ...initialData,
  })

  const [newFeature, setNewFeature] = useState('')
  const [newBenefit, setNewBenefit] = useState('')
  const [pickerTargetField, setPickerTargetField] = useState(null)
  const [notice, setNotice] = useState('')

  const thumbnailRef = useRef(null)
  const mainImageRef = useRef(null)
  const fileDownloadRef = useRef(null)
  const galleryRef = useRef(null)
  const lutBeforeRef = useRef(null)
  const lutAfterRef = useRef(null)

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

  // Tag list handlers
  const addFeature = () => {
    if (!newFeature.trim()) return
    setFormData((prev) => ({ ...prev, features: [...prev.features, newFeature.trim()] }))
    setNewFeature('')
  }

  const removeFeature = (idx) => {
    setFormData((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== idx) }))
  }

  const addBenefit = () => {
    if (!newBenefit.trim()) return
    setFormData((prev) => ({ ...prev, benefits: [...prev.benefits, newBenefit.trim()] }))
    setNewBenefit('')
  }

  const removeBenefit = (idx) => {
    setFormData((prev) => ({ ...prev, benefits: prev.benefits.filter((_, i) => i !== idx) }))
  }

  // Upload handler
  const handleFileUpload = async (e, fieldName) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const ext = file.name.split('.').pop()
      const path = `products/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`
      const { error } = await supabase.storage.from('media').upload(path, file)

      if (error) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setValueField(fieldName, reader.result)
          setNotice(`✅ Image set locally for ${fieldName}`)
        }
        reader.readAsDataURL(file)
        return
      }

      const { data } = supabase.storage.from('media').getPublicUrl(path)
      setValueField(fieldName, data.publicUrl)
      setNotice(`✅ Uploaded image successfully: ${data.publicUrl}`)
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
        const ext = file.name.split('.').pop()
        const path = `products/gallery_${Date.now()}_${Math.random().toString(36).substring(2, 6)}.${ext}`
        const { error } = await supabase.storage.from('media').upload(path, file)

        if (!error) {
          const { data } = supabase.storage.from('media').getPublicUrl(path)
          uploadedUrls.push(data.publicUrl)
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

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="flex items-center justify-between border-b border-[#292033] pb-4">
        <div>
          <span className="text-xs font-semibold text-[#8B4DFF] uppercase tracking-wider">PRODUCTS & ASSETS</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] mt-0.5">
            {initialData.id ? 'Edit Product' : 'New Product'}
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
        <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-[#FFFFFF]">Private Paid Download</h2>
          <div>
            <label className="block text-xs font-semibold text-[#B8B2C2] mb-1.5">Legacy Download File URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                name="download_url"
                value={formData.download_url}
                onChange={handleChange}
                placeholder="https://..."
                className="flex-1 font-mono rounded-xl border border-[#292033] bg-[#110D18] px-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF]"
              />
              <input
                type="file"
                ref={fileDownloadRef}
                onChange={(e) => handleFileUpload(e, 'download_url')}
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

        {/* CARD 5: Features & Benefits List */}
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

        {/* CARD 6: Publish Status */}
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
