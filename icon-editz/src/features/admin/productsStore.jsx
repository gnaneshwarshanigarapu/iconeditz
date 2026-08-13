import React, { createContext, useCallback, useContext, useMemo } from 'react'
import { request } from '../../utils/api'

const ProductsContext = createContext(null)

export function ProductsProvider({ children }) {
  const normalize = (product) => {
    if (!product || typeof product !== 'object') return null
    const rawDrive = product.drive_url || product.driveUrl || product.google_drive_url || product.googleDriveLink || product.driveLink || ''
    const rawZip = product.zip_path || product.downloadUrl || product.download_url || ''
    const driveUrl = rawDrive || (rawZip.includes('drive.google.com') ? rawZip : '')
    const downloadKey = product.download_key || product.r2_object_key || product.downloadKey || null
    const downloadUrl = rawZip.includes('drive.google.com') ? '' : rawZip
    const paymentLinkUrl =
      product.payment_link_url ||
      product.paymentLinkUrl ||
      product.payment_link ||
      product.paymentLink ||
      product.razorpay_payment_link_url ||
      product.razorpay_payment_link ||
      product.payment_url ||
      null

    const paymentLinkId =
      product.payment_link_id ||
      product.paymentLinkId ||
      product.razorpay_payment_link_id ||
      product.razorpayPaymentLinkId ||
      null

    return {
      ...product,
      id: product.id,
      title: product.title || product.name || '',
      name: product.title || product.name || '',
      thumbnail: product.thumbnail || product.thumbnail_path || product.thumbnailUrl,
      thumbnailUrl: product.thumbnail || product.thumbnail_path || product.thumbnailUrl,
      image: product.image || product.thumbnail_path || product.mainImage,
      mainImage: product.main_image || product.mainImage || product.thumbnail_path,
      demoVideo: product.demoVideo || product.demo_video,
      price: Number(product.price || 0),
      discountPrice: product.discountPrice ?? product.discount_price ?? product.salePrice ?? product.sale_price ?? null,
      salePrice: product.discountPrice ?? product.discount_price ?? product.salePrice ?? product.sale_price ?? null,
      driveUrl: driveUrl || '',
      drive_url: driveUrl || '',
      google_drive_url: driveUrl || '',
      downloadUrl: downloadUrl || '',
      download_url: downloadUrl || '',
      zip_path: downloadUrl || '',
      downloadKey,
      download_key: downloadKey,
      r2_object_key: downloadKey,
      paymentLinkUrl,
      payment_link_url: paymentLinkUrl,
      paymentLink: paymentLinkUrl,
      payment_link: paymentLinkUrl,
      razorpay_payment_link_url: paymentLinkUrl,
      paymentLinkId,
      payment_link_id: paymentLinkId,
      razorpayPaymentLinkId: paymentLinkId,
      razorpay_payment_link_id: paymentLinkId,
      published: Boolean(product.published ?? (product.status === 'published')),
    }
  }

  const getProducts = useCallback(async () => {
    const response = await request('/api/products')
    const list = (response.data || response.products || []).map(normalize).filter(Boolean)
    return { data: list, products: list, count: list.length, error: null }
  }, [])

  const getPublishedProducts = useCallback(async () => (await getProducts()).data, [getProducts])

  const getProduct = useCallback(async (id) => {
    if (!id) return null
    const response = await request(`/api/products?id=${encodeURIComponent(id)}`)
    return response.product ? normalize(response.product) : null
  }, [])

  const toRecord = (product) => ({
    ...product,
    thumbnail_path: product.thumbnail || product.thumbnailUrl || product.image || null,
    drive_url: product.driveUrl || product.drive_url || product.google_drive_url || (product.downloadUrl?.includes('drive.google.com') ? product.downloadUrl : null),
    zip_path: (product.downloadUrl || product.zip_path || '').includes('drive.google.com') ? null : (product.downloadUrl || product.zip_path || null),
    download_key: product.downloadKey || product.download_key || product.r2_object_key || null,
    payment_link_url: product.paymentLinkUrl || product.payment_link_url || product.payment_link || undefined,
    payment_link_id: product.paymentLinkId || product.payment_link_id || product.razorpay_payment_link_id || undefined,
    payment_link: product.paymentLinkUrl || product.payment_link_url || product.payment_link || undefined,
    razorpay_payment_link_id: product.paymentLinkId || product.payment_link_id || product.razorpay_payment_link_id || undefined,
    demo_video: product.demoVideo || product.videoUrl || null,
    discount_price: product.discountPrice == null || product.discountPrice === '' ? null : Number(product.discountPrice),
    published: product.status ? product.status === 'published' : Boolean(product.published),
    status: product.status || (product.published ? 'published' : 'draft'),
  })

  const upsertProduct = useCallback(async (product) => {
    const endpoint = product.id ? `/api/products?id=${encodeURIComponent(product.id)}` : '/api/products'
    const response = await request(endpoint, { method: product.id ? 'PUT' : 'POST', body: toRecord(product) })
    return { data: normalize(response.data || response.product), error: null }
  }, [])

  const deleteProduct = useCallback(async (id) => {
    await request(`/api/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    return { data: null, error: null }
  }, [])

  const toggleProductPublish = useCallback(async (id, published) => upsertProduct({ id, published, status: published ? 'published' : 'draft' }), [upsertProduct])

  const getDashboardSummary = useCallback(async () => {
    const response = await request('/api/admin')
    const data = response.data || {}
    return { data: { totalProducts: data.products || 0, totalCustomers: 0, totalSales: 0, todaySales: 0, orders: data.orders || 0, downloads: 0 }, error: null }
  }, [])

  const getRecentProducts = useCallback(async () => {
    const { data } = await getProducts()
    return { data: data.slice(0, 6), error: null }
  }, [getProducts])

  const setProductStatus = useCallback(async (id, published) => {
    return await toggleProductPublish(id, published)
  }, [toggleProductPublish])

  const publishProduct = useCallback((id) => setProductStatus(id, true), [setProductStatus])
  const unpublishProduct = useCallback((id) => setProductStatus(id, false), [setProductStatus])

  const createPaymentLink = useCallback(async (productId) => {
    const response = await request('/api/products?action=create-payment-link', {
      method: 'POST',
      body: { productId },
    })
    return response
  }, [])

  const value = useMemo(() => {
    return {
      getProducts,
      getPublishedProducts,
      getProduct,
      getDashboardSummary,
      getRecentProducts,
      createPaymentLink,
      upsertProduct,
      addProduct: upsertProduct,
      updateProduct: async (id, patch) => upsertProduct({ ...patch, id }),
      archiveProduct: async (id) => toggleProductPublish(id, false),
      deleteProduct,
      toggleProductPublish,
      publishProduct,
      unpublishProduct,
    }
  }, [getProducts, getPublishedProducts, getProduct, createPaymentLink, upsertProduct, deleteProduct, toggleProductPublish, getDashboardSummary, getRecentProducts, publishProduct, unpublishProduct])

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

export function useProducts() {
  const context = useContext(ProductsContext)
  if (!context) throw new Error('useProducts must be used within ProductsProvider')
  return context
}
