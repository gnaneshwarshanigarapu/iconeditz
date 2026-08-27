import React, { useEffect, useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { FiSave, FiUpload, FiFolder, FiTrash2, FiZap, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import { supabase } from '../../utils/supabase'
import { request } from '../../utils/api'
import MediaPickerModal from '../../components/admin/MediaPickerModal'

export default function Settings() {
  const [notice, setNotice] = useState('')
  const [razorpayStatus, setRazorpayStatus] = useState(null)
  const [checkingRazorpay, setCheckingRazorpay] = useState(false)
  const [pickerField, setPickerField] = useState(null)

  const logoFileRef = useRef(null)
  const headerLogoFileRef = useRef(null)

  const authoritativeMetaPixelId = import.meta.env.VITE_META_PIXEL_ID || '1275318392332772'
  const authoritativeGa4Id = import.meta.env.VITE_GA4_MEASUREMENT_ID || 'G-RS888QH7ZR'

  const { register, handleSubmit, reset, setValue, watch, formState: { isSubmitting } } = useForm({
    defaultValues: {
      siteName: 'Icon Editz',
      theme: 'dark',
      siteDescription: 'Premium video editing training, LUT assets, courses and editorial services.',
      logoUrl: '/assets/images/og-icon-editz.png',
      contactEmail: 'info@iconeditz.com',
      contactPhone: '+91 9059857853',
      contactAddress: 'Hyderabad, India',
      metaPixelId: authoritativeMetaPixelId,
      ga4Id: authoritativeGa4Id,
      gtmId: '',

      // Header & Branding
      headerLogoImage: '',
      logoBadgeText: 'IE',
      brandNamePrimary: 'ICON',
      brandNameAccent: 'EDITZ',
      headerButtonText: 'Buy Bundle',
      headerButtonLink: '/assets',

      // Footer / Global Content
      brandTitle: 'Icon Editz',
      youtubeLink: 'https://youtube.com/@iconeditz143',
      instagramLink: 'https://instagram.com/icon._editz',
      contactLocation: 'Hyderabad, India',
      footerContactEmail: 'info@iconeditz.com',
      footerContactPhone: '+91 9059857853',
      newsletterHeading: 'Stay Updated',
      subscribeButtonText: 'Subscribe',
      footerDescription: 'Empowering creators with AI-driven tools and professional video editing resources. Join the future of content creation.',
      newsletterDescription: 'Subscribe to our newsletter for the latest creative tools and editing tips.',
      exploreLinks: `Courses|/courses\nAbout Us|/about\nOur Works|/works\nAssets|/assets\nPrivacy Policy|/privacy-policy\nFAQ|/faq`,
    },
  })

  const logoUrl = watch('logoUrl')
  const headerLogoImage = watch('headerLogoImage')

  useEffect(() => {
    request('/api/settings')
      .then(({ data }) => {
        if (data?.site) {
          reset((defaults) => ({
            ...defaults,
            ...data.site,
            // Guard against stale placeholder/invalid IDs from older setups
            metaPixelId: (data.site.metaPixelId && data.site.metaPixelId !== '1041507241585490') ? data.site.metaPixelId : authoritativeMetaPixelId,
            ga4Id: (data.site.ga4Id && data.site.ga4Id !== 'G-XXXXXXXXXX') ? data.site.ga4Id : authoritativeGa4Id,
          }))
        }
      })
      .catch((err) => setNotice(`Unable to load settings: ${err.message}`))
  }, [reset, authoritativeMetaPixelId, authoritativeGa4Id])

  const onSubmit = async (formValues) => {
    setNotice('')
    try {
      await request('/api/settings', { method: 'PUT', body: { settings: { site: formValues } } })
      setNotice('Settings saved successfully!')
    } catch (err) {
      setNotice(`Save failed: ${err.message}`)
    }
  }

  const handleLocalImageUpload = async (e, fieldName) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`
      const filePath = `settings/${fileName}`

      const { error: uploadError } = await supabase.storage.from('media').upload(filePath, file)

      if (uploadError) {
        // Fallback local data URL
        const reader = new FileReader()
        reader.onloadend = () => {
          setValue(fieldName, reader.result)
          setNotice(`Local image preview updated for ${fieldName}`)
        }
        reader.readAsDataURL(file)
        return
      }

      const { data } = supabase.storage.from('media').getPublicUrl(filePath)
      setValue(fieldName, data.publicUrl)
      setNotice(`Uploaded image successfully: ${data.publicUrl}`)
    } catch (err) {
      setNotice(`Upload error: ${err.message}`)
    }
  }

  const handleMediaSelect = (asset) => {
    if (pickerField && asset.url) {
      setValue(pickerField, asset.url)
      setNotice(`Selected media from library: ${asset.url}`)
    }
    setPickerField(null)
  }

  const checkRazorpayHealth = async () => {
    setCheckingRazorpay(true)
    setRazorpayStatus(null)
    try {
      const viteKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID
      const frontendOk = Boolean(viteKeyId)

      // Query backend health check via server API
      let backendData = null
      let backendErrorMsg = null
      try {
        const res = await supabase.functions.invoke?.('admin') || await fetch('/api/admin?action=razorpay-health').then((r) => r.json())
        backendData = res.data
      } catch (err) {
        backendErrorMsg = err.message
      }

      const backendKeyOk = Boolean(backendData?.backendKeyPresent)
      const backendSecretOk = Boolean(backendData?.backendSecretPresent)
      const apiReachable = Boolean(backendData?.apiReachable)

      const isFullyOk = frontendOk && backendKeyOk && backendSecretOk && apiReachable

      setRazorpayStatus({
        ok: isFullyOk,
        frontendOk,
        backendKeyOk,
        backendSecretOk,
        apiReachable,
        msg: isFullyOk
          ? `Razorpay Gateway Fully Operational! (Key: ${viteKeyId ? `${viteKeyId.slice(0, 8)}...` : 'Configured'})`
          : !frontendOk
          ? 'Missing VITE_RAZORPAY_KEY_ID environment variable'
          : !backendKeyOk
          ? 'Missing RAZORPAY_KEY_ID environment variable on backend server'
          : !backendSecretOk
          ? 'Missing RAZORPAY_KEY_SECRET environment variable on backend server'
          : backendErrorMsg || backendData?.apiMessage || 'Razorpay Gateway API unavailable',
      })
    } catch (err) {
      setRazorpayStatus({ ok: false, msg: err.message })
    } finally {
      setCheckingRazorpay(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto pb-12">
      {/* Top Title Banner */}
      <div className="rounded-3xl border border-[#282033] bg-[#0D0A14] px-8 py-7 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F7FF]">Settings</h1>
        <p className="mt-2 text-sm text-[#A9A3B8]">Manage global site settings and analytics configuration. Page content lives under Website CMS.</p>
      </div>

      {notice && (
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 text-xs font-semibold text-[#F8F7FF] flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-[#716B7E] hover:text-[#F8F7FF] transition">✕</button>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* CARD 1: Global Site Settings & Analytics */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-8 shadow-sm space-y-6">
          <div className="border-b border-[#211A2B] pb-4">
            <h2 className="text-base font-bold text-[#F8F7FF]">Site Identity & Analytics</h2>
            <p className="text-xs text-[#716B7E] mt-1">Configure brand parameters and tracking identifiers.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Site Name</label>
              <input
                type="text"
                {...register('siteName')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Theme</label>
              <select
                {...register('theme')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              >
                <option value="dark">Dark (Studio Noir & Purple)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Site Description</label>
            <textarea
              rows={2}
              {...register('siteDescription')}
              className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
            />
          </div>

          {/* Logo URL + Media Pickers */}
          <div>
            <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Logo URL</label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                {...register('logoUrl')}
                className="flex-1 rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={logoFileRef}
                  onChange={(e) => handleLocalImageUpload(e, 'logoUrl')}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#282033] bg-[#15121F] px-3.5 py-2.5 text-xs font-semibold text-[#F8F7FF] hover:border-[#8B5CF6]/50 transition-all"
                >
                  <FiUpload className="text-[#8B5CF6]" /> Upload
                </button>

                <button
                  type="button"
                  onClick={() => setPickerField('logoUrl')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#282033] bg-[#15121F] px-3.5 py-2.5 text-xs font-semibold text-[#F8F7FF] hover:border-[#8B5CF6]/50 transition-all"
                >
                  <FiFolder className="text-[#8B5CF6]" /> Media Library
                </button>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setValue('logoUrl', '')}
                    className="p-2.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20 transition-all"
                    title="Remove Logo"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            </div>

            {logoUrl && (
              <div className="mt-3 flex items-center gap-3 p-3 rounded-xl border border-[#282033] bg-[#0B0911]">
                <img src={logoUrl} alt="Logo Preview" className="h-10 w-auto object-contain rounded" />
                <span className="text-[11px] text-[#716B7E] font-mono truncate">{logoUrl}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Contact Email</label>
              <input
                type="email"
                {...register('contactEmail')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Contact Phone</label>
              <input
                type="text"
                {...register('contactPhone')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Contact Address</label>
              <input
                type="text"
                {...register('contactAddress')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#A9A3B8]">Meta Pixel / Dataset ID</label>
                <span className="text-[10px] text-[#8B5CF6] font-mono">1275318392332772</span>
              </div>
              <input
                type="text"
                {...register('metaPixelId')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#A9A3B8]">GA4 Measurement ID</label>
                <span className="text-[10px] text-[#8B5CF6] font-mono">G-RS888QH7ZR</span>
              </div>
              <input
                type="text"
                {...register('ga4Id')}
                placeholder="G-RS888QH7ZR"
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#A9A3B8]">Google Tag Manager ID</label>
                <span className="text-[10px] text-[#716B7E]">Optional</span>
              </div>
              <input
                type="text"
                {...register('gtmId')}
                placeholder="GTM-XXXXXXX"
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>
        </div>

        {/* CARD 2: Header & Branding */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-7 shadow-sm space-y-4">
          <div className="border-b border-[#211A2B] pb-3">
            <h2 className="text-base font-bold text-[#F8F7FF]">Header & Navigation Branding</h2>
            <p className="text-xs text-[#716B7E] mt-0.5">Customize navbar labels and call-to-action button.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Header Logo Image</label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                {...register('headerLogoImage')}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={headerLogoFileRef}
                  onChange={(e) => handleLocalImageUpload(e, 'headerLogoImage')}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => headerLogoFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#282033] bg-[#15121F] px-3.5 py-2.5 text-xs font-semibold text-[#F8F7FF] hover:border-[#8B5CF6]/50 transition-all"
                >
                  <FiUpload className="text-[#8B5CF6]" /> Upload
                </button>

                <button
                  type="button"
                  onClick={() => setPickerField('headerLogoImage')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#282033] bg-[#15121F] px-3.5 py-2.5 text-xs font-semibold text-[#F8F7FF] hover:border-[#8B5CF6]/50 transition-all"
                >
                  <FiFolder className="text-[#8B5CF6]" /> Media Library
                </button>

                {headerLogoImage && (
                  <button
                    type="button"
                    onClick={() => setValue('headerLogoImage', '')}
                    className="p-2.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20 transition-all"
                    title="Remove Header Logo"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            </div>

            {headerLogoImage && (
              <div className="mt-3 flex items-center gap-3 p-3 rounded-xl border border-[#282033] bg-[#0B0911]">
                <img src={headerLogoImage} alt="Header Logo Preview" className="h-10 w-auto object-contain rounded" />
                <span className="text-[11px] text-[#716B7E] font-mono truncate">{headerLogoImage}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Logo Badge Text</label>
              <input
                type="text"
                {...register('logoBadgeText')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Brand Primary</label>
              <input
                type="text"
                {...register('brandNamePrimary')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Brand Accent</label>
              <input
                type="text"
                {...register('brandNameAccent')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Header Button Text</label>
              <input
                type="text"
                {...register('headerButtonText')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Header Button Link</label>
              <input
                type="text"
                {...register('headerButtonLink')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>
        </div>

        {/* CARD 3: Footer / Global Content */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-7 shadow-sm space-y-4">
          <div className="border-b border-[#211A2B] pb-3">
            <h2 className="text-base font-bold text-[#F8F7FF]">Footer & Global Social Links</h2>
            <p className="text-xs text-[#716B7E] mt-0.5">Manage footer description, social profiles, and quick navigation links.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Brand Title</label>
              <input
                type="text"
                {...register('brandTitle')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">YouTube Link</label>
              <input
                type="text"
                {...register('youtubeLink')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Instagram Link</label>
              <input
                type="text"
                {...register('instagramLink')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Contact Location</label>
              <input
                type="text"
                {...register('contactLocation')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Footer Contact Email</label>
              <input
                type="email"
                {...register('footerContactEmail')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Footer Contact Phone</label>
              <input
                type="text"
                {...register('footerContactPhone')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Newsletter Heading</label>
              <input
                type="text"
                {...register('newsletterHeading')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Subscribe Button Text</label>
              <input
                type="text"
                {...register('subscribeButtonText')}
                className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Footer Description</label>
            <textarea
              rows={2}
              {...register('footerDescription')}
              className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Newsletter Description</label>
            <textarea
              rows={2}
              {...register('newsletterDescription')}
              className="w-full rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A9A3B8] mb-1.5">Explore Links (Format: Label|URL per line)</label>
            <textarea
              rows={4}
              {...register('exploreLinks')}
              className="w-full font-mono rounded-xl border border-[#282033] bg-[#0B0911] px-4 py-2.5 text-xs text-[#F8F7FF] placeholder:text-[#716B7E] outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition"
            />
          </div>
        </div>

        {/* CARD 4: Razorpay Integration Health Check */}
        <div className="rounded-3xl border border-[#282033] bg-[#11101A] p-7 shadow-sm space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#211A2B] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#F8F7FF]">Razorpay Integration Health</h2>
              <p className="text-xs text-[#716B7E]">Verify live checkout credentials and payment gateway status.</p>
            </div>

            <button
              type="button"
              onClick={checkRazorpayHealth}
              disabled={checkingRazorpay}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-4 py-2.5 text-xs font-bold text-[#A855F7] hover:bg-[#8B5CF6]/25 transition-all disabled:opacity-50"
            >
              <FiZap className="text-[#A855F7]" /> {checkingRazorpay ? 'Checking...' : 'Check Razorpay Health'}
            </button>
          </div>

          {razorpayStatus && (
            <div className="space-y-3 pt-1">
              <div
                className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                  razorpayStatus.ok
                    ? 'border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#F8F7FF]'
                    : 'border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]'
                }`}
              >
                {razorpayStatus.ok ? <FiCheckCircle className="text-[#8B5CF6]" /> : <FiAlertCircle />}
                <span>{razorpayStatus.msg}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-[11px]">
                <div className={`p-3 rounded-xl border flex flex-col gap-1 ${razorpayStatus.frontendOk ? 'border-[#8B5CF6]/20 bg-[#15121F] text-[#F8F7FF]' : 'border-red-500/20 bg-red-500/5 text-red-300'}`}>
                  <span className="font-bold">Frontend Public Key</span>
                  <span className="text-[10px] text-[#716B7E]">VITE_RAZORPAY_KEY_ID</span>
                  <span className={`font-semibold ${razorpayStatus.frontendOk ? 'text-[#A855F7]' : 'text-red-400'}`}>{razorpayStatus.frontendOk ? 'Configured' : 'Missing'}</span>
                </div>

                <div className={`p-3 rounded-xl border flex flex-col gap-1 ${razorpayStatus.backendKeyOk ? 'border-[#8B5CF6]/20 bg-[#15121F] text-[#F8F7FF]' : 'border-amber-500/20 bg-amber-500/5 text-amber-300'}`}>
                  <span className="font-bold">Backend Server Key</span>
                  <span className="text-[10px] text-[#716B7E]">RAZORPAY_KEY_ID</span>
                  <span className={`font-semibold ${razorpayStatus.backendKeyOk ? 'text-[#A855F7]' : 'text-amber-400'}`}>{razorpayStatus.backendKeyOk ? 'Configured' : 'Missing'}</span>
                </div>

                <div className={`p-3 rounded-xl border flex flex-col gap-1 ${razorpayStatus.backendSecretOk ? 'border-[#8B5CF6]/20 bg-[#15121F] text-[#F8F7FF]' : 'border-amber-500/20 bg-amber-500/5 text-amber-300'}`}>
                  <span className="font-bold">Backend Server Secret</span>
                  <span className="text-[10px] text-[#716B7E]">RAZORPAY_KEY_SECRET</span>
                  <span className={`font-semibold ${razorpayStatus.backendSecretOk ? 'text-[#A855F7]' : 'text-amber-400'}`}>{razorpayStatus.backendSecretOk ? 'Configured (Hidden)' : 'Missing'}</span>
                </div>

                <div className={`p-3 rounded-xl border flex flex-col gap-1 ${razorpayStatus.apiReachable ? 'border-[#8B5CF6]/20 bg-[#15121F] text-[#F8F7FF]' : 'border-amber-500/20 bg-amber-500/5 text-amber-300'}`}>
                  <span className="font-bold">Razorpay Gateway API</span>
                  <span className="text-[10px] text-[#716B7E]">api.razorpay.com</span>
                  <span className={`font-semibold ${razorpayStatus.apiReachable ? 'text-[#A855F7]' : 'text-amber-400'}`}>{razorpayStatus.apiReachable ? 'Reachable' : 'Offline'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] px-8 py-3 text-xs font-bold text-white shadow-lg shadow-[#8B5CF6]/25 transition-all disabled:opacity-50"
          >
            <FiSave /> {isSubmitting ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Media Picker Modal */}
      {pickerField && (
        <MediaPickerModal
          isOpen={Boolean(pickerField)}
          onClose={() => setPickerField(null)}
          onSelect={handleMediaSelect}
        />
      )}
    </div>
  )
}
