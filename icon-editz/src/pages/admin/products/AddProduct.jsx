import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductForm from '../../../components/admin/ProductForm'
import { useProducts } from '../../../hooks/useProducts'

const parseList = (value) =>
  Array.isArray(value)
    ? value
    : typeof value === 'string'
    ? value.split(',').map((item) => item.trim()).filter(Boolean)
    : []

export default function AddProduct() {
  const { addProduct } = useProducts()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const onSubmit = async (data) => {
    setError('')
    setSaving(true)

    try {
      const product = {
        title: data.title || 'Untitled',
        slug: data.slug,
        category: data.category || 'Uncategorized',
        thumbnail: data.thumbnail || '',
        mainImage: data.mainImage || data.thumbnail || '',
        downloadUrl: data.downloadUrl || '',
        downloadKey: data.downloadKey || data.download_key || data.r2_object_key || null,
        downloadFilename: data.downloadFilename || data.download_filename || null,
        storageProvider: data.storageProvider || data.storage_provider || 'r2',
        downloadType: data.downloadType || data.download_type || 'r2',
        fileSize: data.fileSize || data.file_size || null,
        contentType: data.contentType || data.content_type || null,
        screenshots: parseList(data.screenshots),
        demoVideo: data.demoVideo || data.productVideoUrl || '',
        description: data.description || '',
        features: parseList(data.features),
        benefits: parseList(data.benefits),
        price: Number(data.price) || 0,
        discountPrice: data.discountPrice ? Number(data.discountPrice) : null,
        tags: parseList(data.tags),
        published: data.published !== false && data.status !== 'draft',
        status: data.published !== false && data.status !== 'draft' ? 'published' : 'draft',
        createdAt: new Date().toISOString(),
      }
      console.log('[Product Upload - Admin Submit]', product)
      await addProduct(product)
      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Unable to create product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {error && <p className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444] font-semibold">{error}</p>}
      <ProductForm onSubmit={onSubmit} isEditing={false} />
      {saving && <p className="text-center text-xs font-medium text-[#707873] animate-pulse">Saving product asset to Supabase database...</p>}
    </div>
  )
}
