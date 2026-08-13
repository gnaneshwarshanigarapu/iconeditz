import React, { useEffect, useMemo, useState, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { FiFolder, FiUploadCloud, FiImage, FiX, FiCheck, FiPlus, FiTrash2, FiSave, FiVideo } from 'react-icons/fi'
import MediaPickerModal from './MediaPickerModal'
import { request } from '../../utils/api'

export default function ProductForm({ defaultValues, onSubmit, isEditing = false }) {
  const navigate = useNavigate()
  const [activeMediaTarget, setActiveMediaTarget] = useState(null)
  const [uploadingField, setUploadingField] = useState(null)

  // Features & Benefits State
  const [featureInput, setFeatureInput] = useState('')
  const [featuresList, setFeaturesList] = useState([])
  const [benefitInput, setBenefitInput] = useState('')
  const [benefitsList, setBenefitsList] = useState([])

  // Gallery & Additional Assets State
  const [galleryUrlInput, setGalleryUrlInput] = useState('')
  const [galleryImages, setGalleryImages] = useState([])
  const [videoType, setVideoType] = useState('none') // 'none', 'youtube', 'direct'

  const fileInputRefs = {
    thumbnail: useRef(null),
    mainImage: useRef(null),
    downloadUrl: useRef(null),
    beforeImage: useRef(null),
    afterImage: useRef(null),
    gallery: useRef(null),
  }

  const defaults = useMemo(
    () => ({
      title: '',
      slug: '',
      category: '',
      price: 0,
      discountPrice: 0,
      description: '',
      driveUrl: '',
      downloadUrl: '',
      downloadKey: '',
      thumbnail: '',
      mainImage: '',
      createRazorpayLink: true,
      galleryLayout: 'Three Card Grid',
      productVideoUrl: '',
      beforeImage: '',
      afterImage: '',
      seoTitle: '',
      seoDescription: '',
      published: true,
      status: 'published',
      ...(defaultValues || {}),
    }),
    [defaultValues],
  )

  const { register, handleSubmit, control, reset, setValue, watch } = useForm({ defaultValues: defaults })

  useEffect(() => {
    reset(defaults)
    if (defaults.features) {
      const arr = Array.isArray(defaults.features)
        ? defaults.features
        : typeof defaults.features === 'string'
        ? defaults.features.split(',').map((s) => s.trim()).filter(Boolean)
        : []
      setFeaturesList(arr)
    }
    if (defaults.benefits) {
      const arr = Array.isArray(defaults.benefits)
        ? defaults.benefits
        : typeof defaults.benefits === 'string'
        ? defaults.benefits.split(',').map((s) => s.trim()).filter(Boolean)
        : []
      setBenefitsList(arr)
    }
    if (defaults.screenshots) {
      const arr = Array.isArray(defaults.screenshots)
        ? defaults.screenshots
        : typeof defaults.screenshots === 'string'
        ? defaults.screenshots.split(',').map((s) => s.trim()).filter(Boolean)
        : []
      setGalleryImages(arr)
    }
    if (defaults.demoVideo || defaults.productVideoUrl) {
      const url = defaults.demoVideo || defaults.productVideoUrl
      if (url.includes('youtube') || url.includes('youtu.be')) {
        setVideoType('youtube')
      } else if (url) {
        setVideoType('direct')
      }
    }
  }, [defaults, reset])

  const watchTitle = watch('title')
  const watchSlug = watch('slug')
  const watchThumbnail = watch('thumbnail')
  const watchMainImage = watch('mainImage')
  const watchDownloadUrl = watch('downloadUrl')
  const watchBeforeImage = watch('beforeImage')
  const watchAfterImage = watch('afterImage')

  // Auto-generate slug from title
  useEffect(() => {
    if (watchTitle && !isEditing && !watchSlug) {
      const generatedSlug = watchTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
      setValue('slug', generatedSlug)
    }
  }, [watchTitle, isEditing, watchSlug, setValue])

  const handleMediaSelect = (url) => {
    if (activeMediaTarget) {
      if (activeMediaTarget === 'gallery') {
        setGalleryImages((prev) => [...prev, url])
      } else {
        setValue(activeMediaTarget, url)
      }
      setActiveMediaTarget(null)
    }
  }

  const handleDirectUpload = async (e, fieldName) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField(fieldName)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await request('/api/uploads', {
        method: 'POST',
        body: formData,
      })
      if (res.data?.url) {
        if (fieldName === 'gallery') {
          setGalleryImages((prev) => [...prev, res.data.url])
        } else {
          setValue(fieldName, res.data.url)
        }
      }
    } catch (err) {
      alert(`Upload error: ${err.message}`)
    } finally {
      setUploadingField(null)
    }
  }

  const addFeature = () => {
    if (featureInput.trim()) {
      setFeaturesList((prev) => [...prev, featureInput.trim()])
      setFeatureInput('')
    }
  }

  const removeFeature = (index) => {
    setFeaturesList((prev) => prev.filter((_, i) => i !== index))
  }

  const addBenefit = () => {
    if (benefitInput.trim()) {
      setBenefitsList((prev) => [...prev, benefitInput.trim()])
      setBenefitInput('')
    }
  }

  const removeBenefit = (index) => {
    setBenefitsList((prev) => prev.filter((_, i) => i !== index))
  }

  const addGalleryUrl = () => {
    if (galleryUrlInput.trim()) {
      setGalleryImages((prev) => [...prev, galleryUrlInput.trim()])
      setGalleryUrlInput('')
    }
  }

  const removeGalleryImage = (index) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index))
  }

  const onFormSubmit = (data) => {
    const isPublishing = data.published !== false && data.status !== 'draft'

    const payload = {
      ...data,
      features: featuresList,
      benefits: benefitsList,
      screenshots: galleryImages,
      demoVideo: data.productVideoUrl || data.demoVideo || '',
      published: isPublishing,
      status: isPublishing ? 'published' : 'draft',
    }

    onSubmit(payload)
  }

  const inputClass =
    'w-full rounded-xl border border-[#242D28] bg-[#151C18] px-4 py-2.5 text-xs text-[#F5F5F7] outline-none transition-all placeholder:text-[#707873] focus:border-[#8B4DFF]'
  const labelClass = 'mb-1.5 block text-xs font-semibold text-[#A6ADA8]'
  const cardClass = 'rounded-2xl border border-[#242D28] bg-[#101613] p-6 shadow-sm space-y-4'

  return (
    <div className="space-y-6 text-xs max-w-5xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="flex items-center justify-between rounded-2xl border border-[#242D28] bg-[#101613] p-5 shadow-sm">
        <h2 className="text-xl font-bold text-[#F5F5F7] sm:text-2xl">
          {isEditing ? 'Edit Product' : 'New Product'}
        </h2>
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#151C18] border border-[#242D28] text-[#707873] hover:text-[#F5F5F7] transition-all"
          title="Close Form"
        >
          <FiX className="text-base" />
        </button>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        {/* Card 1: Basic Information */}
        <div className={cardClass}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                {...register('title', { required: true })}
                className={inputClass}
                placeholder="Premium Text Pack"
              />
            </div>

            <div>
              <label className={labelClass}>Slug *</label>
              <input
                {...register('slug', { required: true })}
                className={`${inputClass} font-mono text-[#8B4DFF]`}
                placeholder="premium-text-pack"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <input
              {...register('category')}
              className={inputClass}
              placeholder="e.g., LUT Pack"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Price (₹)</label>
              <input
                type="number"
                step="1"
                {...register('price')}
                className={inputClass}
                placeholder="0"
              />
            </div>

            <div>
              <label className={labelClass}>Sale Price (₹)</label>
              <input
                type="number"
                step="1"
                {...register('discountPrice')}
                className={inputClass}
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <textarea
                  {...field}
                  className={`${inputClass} leading-relaxed`}
                  rows={4}
                  placeholder="Detailed description of product pack..."
                />
              )}
            />
          </div>
        </div>

        {/* Card 2: Private Paid Download */}
        <div className={cardClass}>
          <div>
            <h3 className="text-sm font-bold text-[#F5F5F7]">Private Paid Download</h3>
            <p className="text-[11px] text-[#707873] mt-0.5">
              Use this for ZIP files, project files, LUT packs, templates, and paid course materials. Customers can access this only after successful payment.
            </p>
          </div>

          <div>
            <label className={labelClass}>Legacy Download File URL</label>
            <input
              {...register('downloadUrl')}
              className={inputClass}
              placeholder="https://example.com/file.zip"
            />
            <p className="text-[10px] text-[#707873] mt-1">
              Manual URL is for old products only. New paid files should use the protected upload below.
            </p>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRefs.downloadUrl}
              onChange={(e) => handleDirectUpload(e, 'downloadUrl')}
              className="hidden"
              accept=".zip,.rar,.7z,.pdf,.mp4"
            />
            <button
              type="button"
              onClick={() => fileInputRefs.downloadUrl.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#242D28] bg-[#151C18] px-4 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiUploadCloud />
              <span>{uploadingField === 'downloadUrl' ? 'Uploading...' : 'Upload Private File'}</span>
            </button>
          </div>
        </div>

        {/* Card 3: Thumbnail Image */}
        <div className={cardClass}>
          <div>
            <h3 className="text-sm font-bold text-[#F5F5F7]">Thumbnail Image</h3>
            <p className="text-[11px] text-[#707873] mt-0.5">
              Recommended Thumbnail Image Size: 1080 × 1080 px. Ratio: 1:1 square. Used only for Assets product cards.
            </p>
          </div>

          <div>
            <label className={labelClass}>Thumbnail Image</label>
            <input
              {...register('thumbnail')}
              className={inputClass}
              placeholder="https://assets.iconeditz.com/products/..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="file"
              ref={fileInputRefs.thumbnail}
              onChange={(e) => handleDirectUpload(e, 'thumbnail')}
              className="hidden"
              accept="image/*"
            />
            <button
              type="button"
              onClick={() => fileInputRefs.thumbnail.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiUploadCloud />
              <span>{uploadingField === 'thumbnail' ? 'Uploading...' : 'Upload Image'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMediaTarget('thumbnail')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiFolder />
              <span>Select from Media Library</span>
            </button>

            {watchMainImage && (
              <button
                type="button"
                onClick={() => setValue('thumbnail', watchMainImage)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#A6ADA8] hover:text-[#F5F5F7] transition-all"
              >
                Use same image as Main Product Image
              </button>
            )}
          </div>

          {watchThumbnail && (
            <div className="mt-3 space-y-2">
              <div className="max-w-md overflow-hidden rounded-xl border border-[#242D28] bg-[#151C18] p-2">
                <img src={watchThumbnail} alt="Thumbnail Preview" className="h-56 w-full object-cover rounded-lg" />
              </div>
              <button
                type="button"
                onClick={() => setValue('thumbnail', '')}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-2.5 py-1 text-[11px] font-semibold text-[#EF4444] hover:bg-[#EF4444]/20"
              >
                Clear Image
              </button>
            </div>
          )}
        </div>

        {/* Card 4: Main Product Image */}
        <div className={cardClass}>
          <div>
            <h3 className="text-sm font-bold text-[#F5F5F7]">Main Product Image</h3>
            <p className="text-[11px] text-[#707873] mt-0.5">
              Used on product detail page hero. Recommended size: 1200 × 900 px or 1600 × 1200 px. For wide product posters use 1920 × 1080 px.
            </p>
          </div>

          <div>
            <label className={labelClass}>Main Product Image</label>
            <input
              {...register('mainImage')}
              className={inputClass}
              placeholder="https://assets.iconeditz.com/products/..."
            />
            <span className="mt-1 block text-[10px] text-[#707873]">Accepted formats: JPG, PNG, WEBP</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="file"
              ref={fileInputRefs.mainImage}
              onChange={(e) => handleDirectUpload(e, 'mainImage')}
              className="hidden"
              accept="image/*"
            />
            <button
              type="button"
              onClick={() => fileInputRefs.mainImage.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiUploadCloud />
              <span>{uploadingField === 'mainImage' ? 'Uploading...' : 'Upload Image'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMediaTarget('mainImage')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiFolder />
              <span>Select from Media Library</span>
            </button>

            {watchThumbnail && (
              <button
                type="button"
                onClick={() => setValue('mainImage', watchThumbnail)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#A6ADA8] hover:text-[#F5F5F7] transition-all"
              >
                Use same image as Thumbnail Image
              </button>
            )}
          </div>

          {watchMainImage && (
            <div className="mt-3 space-y-2">
              <div className="max-w-md overflow-hidden rounded-xl border border-[#242D28] bg-[#151C18] p-2">
                <img src={watchMainImage} alt="Main Image Preview" className="h-56 w-full object-cover rounded-lg" />
              </div>
              <button
                type="button"
                onClick={() => setValue('mainImage', '')}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-2.5 py-1 text-[11px] font-semibold text-[#EF4444] hover:bg-[#EF4444]/20"
              >
                Clear Image
              </button>
            </div>
          )}
        </div>

        {/* Card 5: Razorpay Payment Link */}
        <div className={cardClass}>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('createRazorpayLink')}
              className="mt-0.5 rounded border-[#242D28] bg-[#151C18] text-[#8B4DFF] focus:ring-0"
            />
            <div>
              <span className="text-xs font-bold text-[#F5F5F7]">Also create Razorpay Payment Link after save</span>
              <p className="text-[11px] text-[#707873] mt-0.5">
                Enabled: creates a Razorpay Payment Link after saving this product. Website checkout still uses Razorpay Orders.
              </p>
            </div>
          </label>
        </div>

        {/* Card 6: Features */}
        <div className={cardClass}>
          <label className={labelClass}>Features</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={featureInput}
              onChange={(e) => setFeatureInput(e.target.value)}
              placeholder="Add a features item"
              className={inputClass}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addFeature()
                }
              }}
            />
            <button
              type="button"
              onClick={addFeature}
              className="rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-5 py-2 text-xs font-bold text-white transition-all"
            >
              Add
            </button>
          </div>

          {featuresList.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {featuresList.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#242D28] bg-[#151C18] px-3 py-1 text-xs text-[#F5F5F7]"
                >
                  {item}
                  <button type="button" onClick={() => removeFeature(idx)} className="text-[#707873] hover:text-[#EF4444]">
                    <FiX className="text-xs" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card 7: Benefits */}
        <div className={cardClass}>
          <label className={labelClass}>Benefits</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={benefitInput}
              onChange={(e) => setBenefitInput(e.target.value)}
              placeholder="Add a benefits item"
              className={inputClass}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addBenefit()
                }
              }}
            />
            <button
              type="button"
              onClick={addBenefit}
              className="rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-5 py-2 text-xs font-bold text-white transition-all"
            >
              Add
            </button>
          </div>

          {benefitsList.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {benefitsList.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#242D28] bg-[#151C18] px-3 py-1 text-xs text-[#F5F5F7]"
                >
                  {item}
                  <button type="button" onClick={() => removeBenefit(idx)} className="text-[#707873] hover:text-[#EF4444]">
                    <FiX className="text-xs" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card 8: Product Gallery Images */}
        <div className={cardClass}>
          <div>
            <h3 className="text-sm font-bold text-[#F5F5F7]">Product Gallery Images</h3>
            <p className="text-[11px] text-[#707873] mt-0.5">
              Extra images shown only in Product Gallery. Do not add the main product image here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={galleryUrlInput}
              onChange={(e) => setGalleryUrlInput(e.target.value)}
              placeholder="https://example.com/image.png"
              className="flex-1 min-w-[200px] rounded-xl border border-[#242D28] bg-[#151C18] px-4 py-2 text-xs text-[#F5F5F7] outline-none focus:border-[#8B4DFF]"
            />
            <button
              type="button"
              onClick={addGalleryUrl}
              className="rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-4 py-2 text-xs font-bold text-white transition-all"
            >
              Add
            </button>

            <input
              type="file"
              ref={fileInputRefs.gallery}
              onChange={(e) => handleDirectUpload(e, 'gallery')}
              className="hidden"
              accept="image/*"
            />
            <button
              type="button"
              onClick={() => fileInputRefs.gallery.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiUploadCloud />
              <span>{uploadingField === 'gallery' ? 'Uploading...' : 'Upload Gallery Images'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMediaTarget('gallery')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50 transition-all"
            >
              <FiFolder />
              <span>Select from Media Library</span>
            </button>
          </div>

          {galleryImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
              {galleryImages.map((imgUrl, idx) => (
                <div key={idx} className="relative group aspect-video overflow-hidden rounded-xl border border-[#242D28] bg-[#151C18]">
                  <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-lg bg-[#EF4444] text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <FiX className="text-xs" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className={labelClass}>Product Gallery Layout</label>
            <select
              {...register('galleryLayout')}
              className={inputClass}
            >
              <option value="Three Card Grid">Three Card Grid</option>
              <option value="Two Card Grid">Two Card Grid</option>
              <option value="Single Large">Single Large</option>
              <option value="Carousel Slider">Carousel Slider</option>
            </select>
            <p className="text-[10px] text-[#707873] mt-1">Choose how gallery images appear on the asset detail page.</p>
          </div>
        </div>

        {/* Card 9: Product Video */}
        <div className={cardClass}>
          <label className={labelClass}>Product Video</label>
          <div className="flex flex-wrap items-center gap-4 py-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#F5F5F7]">
              <input
                type="radio"
                name="videoType"
                value="none"
                checked={videoType === 'none'}
                onChange={() => setVideoType('none')}
                className="text-[#8B4DFF] focus:ring-0"
              />
              <span>None</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#F5F5F7]">
              <input
                type="radio"
                name="videoType"
                value="youtube"
                checked={videoType === 'youtube'}
                onChange={() => setVideoType('youtube')}
                className="text-[#8B4DFF] focus:ring-0"
              />
              <span>YouTube Link</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#F5F5F7]">
              <input
                type="radio"
                name="videoType"
                value="direct"
                checked={videoType === 'direct'}
                onChange={() => setVideoType('direct')}
                className="text-[#8B4DFF] focus:ring-0"
              />
              <span>Direct Video</span>
            </label>
          </div>

          {videoType !== 'none' && (
            <div className="pt-2">
              <label className={labelClass}>
                {videoType === 'youtube' ? 'YouTube Video URL' : 'Direct MP4 Video URL'}
              </label>
              <input
                {...register('productVideoUrl')}
                className={inputClass}
                placeholder={videoType === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://assets.iconeditz.com/video.mp4'}
              />
            </div>
          )}
        </div>

        {/* Card 10: LUT Before / After Images */}
        <div className={cardClass}>
          <h3 className="text-sm font-bold text-[#F5F5F7]">LUT Before / After Images</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Before Image</label>
              <input
                {...register('beforeImage')}
                className={inputClass}
                placeholder="https://assets.iconeditz.com/product/before.jpg"
              />
              <div className="mt-2">
                <input
                  type="file"
                  ref={fileInputRefs.beforeImage}
                  onChange={(e) => handleDirectUpload(e, 'beforeImage')}
                  className="hidden"
                  accept="image/*"
                />
                <button
                  type="button"
                  onClick={() => fileInputRefs.beforeImage.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-1.5 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50"
                >
                  <FiUploadCloud /> Upload Image
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass}>After Image</label>
              <input
                {...register('afterImage')}
                className={inputClass}
                placeholder="https://assets.iconeditz.com/product/after.jpg"
              />
              <div className="mt-2">
                <input
                  type="file"
                  ref={fileInputRefs.afterImage}
                  onChange={(e) => handleDirectUpload(e, 'afterImage')}
                  className="hidden"
                  accept="image/*"
                />
                <button
                  type="button"
                  onClick={() => fileInputRefs.afterImage.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#242D28] bg-[#151C18] px-3.5 py-1.5 text-xs font-semibold text-[#F5F5F7] hover:border-[#8B4DFF]/50"
                >
                  <FiUploadCloud /> Upload Image
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Card 11: SEO */}
        <div className={cardClass}>
          <div>
            <label className={labelClass}>SEO Title</label>
            <input
              {...register('seoTitle')}
              className={inputClass}
              placeholder="Meta title for product..."
            />
          </div>

          <div>
            <label className={labelClass}>SEO Description</label>
            <textarea
              {...register('seoDescription')}
              rows={3}
              className={inputClass}
              placeholder="Meta description..."
            />
          </div>
        </div>

        {/* Card 12: Status & Submit Buttons */}
        <div className={cardClass}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register('published')}
              className="rounded border-[#242D28] bg-[#151C18] text-[#8B4DFF] focus:ring-0"
            />
            <span className="text-xs font-bold text-[#F5F5F7]">Publish this product</span>
          </label>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] hover:bg-[#22C55E]/90 px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all"
          >
            <FiCheck className="text-base" />
            <span>Save Product</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="rounded-xl border border-[#242D28] bg-[#151C18] px-5 py-2.5 text-xs font-semibold text-[#A6ADA8] hover:text-[#F5F5F7] transition-all"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Media Library Picker Modal */}
      <MediaPickerModal
        isOpen={Boolean(activeMediaTarget)}
        onClose={() => setActiveMediaTarget(null)}
        onSelect={handleMediaSelect}
      />
    </div>
  )
}
