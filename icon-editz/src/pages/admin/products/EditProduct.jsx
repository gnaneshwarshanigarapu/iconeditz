import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ProductForm from '../../../components/admin/ProductForm'
import { useProducts } from '../../../hooks/useProducts'
import { getProductPaymentLink } from '../../../utils/productFields'

export default function EditProduct() {
  const { id } = useParams()
  const { getProduct, updateProduct, createPaymentLink } = useProducts()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true
    getProduct(id)
      .then((data) => {
        if (mounted) {
          if (data) setProduct(data)
          else setError('Product not found in database.')
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Error fetching product.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [getProduct, id])

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-8 text-center text-xs text-[#777080] animate-pulse">
        Loading product asset details...
      </div>
    )
  }

  if (!product) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-[#110D18] p-8 text-center text-xs text-red-300">
        {error || 'Product asset not found.'}
      </div>
    )
  }

  const onSubmit = async (formData) => {
    setError('')
    setSaving(true)

    try {
      const patch = {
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

      console.log('[Edit Product Submit Patch]', patch)
      await updateProduct(id, patch)

      // Create Razorpay Payment Link ONLY if checkbox was checked AND no payment link already exists
      const existingLink = getProductPaymentLink(product)
      if (formData.also_create_razorpay && !existingLink) {
        try {
          await createPaymentLink(id)
        } catch {
          // Non-blocking fallback
        }
      }

      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Unable to update product asset.')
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
      <ProductForm
        mode="edit"
        initialData={product}
        onSubmit={onSubmit}
        isSubmitting={saving}
        onCancel={() => navigate('/admin/products')}
      />
    </div>
  )
}
