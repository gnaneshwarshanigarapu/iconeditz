import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductForm from '../../../components/admin/ProductForm'
import { useProducts } from '../../../hooks/useProducts'

export default function AddProduct() {
  const { addProduct, createPaymentLink } = useProducts()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const onSubmit = async (formData) => {
    setError('')
    setSaving(true)

    try {
      const payload = {
        title: formData.title || 'Untitled Product',
        slug: formData.slug,
        category: formData.category || 'Luts',
        price: Number(formData.price) || 0,
        discountPrice: formData.sale_price !== '' && formData.sale_price !== null ? Number(formData.sale_price) : null,
        description: formData.description || '',
        privateDownloadUrl: formData.privateDownloadUrl || '',
        thumbnail: formData.thumbnail || '',
        mainImage: formData.main_image || formData.thumbnail || '',
        features: formData.features || [],
        benefits: formData.benefits || [],
        galleryImages: formData.gallery_images || [],
        galleryLayout: formData.gallery_layout || 'three-card-grid',
        videoType: formData.video_option || 'none',
        videoUrl: formData.video_option === 'youtube' ? formData.youtube_url : formData.video_file_url,
        videoThumbnailUrl: formData.video_thumbnail_url || '',
        beforeImage: formData.lut_before_image || '',
        afterImage: formData.lut_after_image || '',
        seoTitle: formData.seo_title || '',
        seoDescription: formData.seo_description || '',
        published: Boolean(formData.published),
        status: formData.published ? 'published' : 'draft',
      }

      console.log('[Add Product Submit Payload]', payload)
      const res = await addProduct(payload)
      const createdProduct = res.data

      // Generate Razorpay Payment Link if checkbox was checked
      if (formData.also_create_razorpay && createdProduct?.id) {
        try {
          await createPaymentLink(createdProduct.id)
        } catch {
          // Non-blocking fallback
        }
      }

      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Unable to create product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-semibold text-red-200">
          {error}
        </div>
      )}
      <ProductForm mode="create" onSubmit={onSubmit} isSubmitting={saving} onCancel={() => navigate('/admin/products')} />
    </div>
  )
}
