import React, { createContext, useCallback, useContext, useMemo } from 'react'
import { request } from '../../utils/api'

const ProductsContext = createContext(null)

// The new provider is much simpler. It no longer holds any state itself.
// It just provides the API functions to the rest of the app.
// Components will be responsible for their own data fetching and state management.
export function ProductsProvider({ children }) {

  const normalize = (product) => {
    const rawDrive = product.drive_url || product.driveUrl || product.google_drive_url || product.googleDriveLink || product.driveLink || ''
    const rawZip = product.zip_path || product.downloadUrl || ''
    const driveUrl = rawDrive || (rawZip.includes('drive.google.com') ? rawZip : '')
    const downloadKey = product.download_key || product.r2_object_key || product.downloadKey || null
    const downloadUrl = rawZip.includes('drive.google.com') ? '' : rawZip

    return {
      ...product,
      thumbnail: product.thumbnail || product.thumbnail_path,
      image: product.image || product.thumbnail_path,
      demoVideo: product.demoVideo || product.demo_video,
      discountPrice: product.discountPrice ?? product.discount_price,
      driveUrl: driveUrl || '',
      drive_url: driveUrl || '',
      google_drive_url: driveUrl || '',
      downloadUrl: downloadUrl || '',
      zip_path: downloadUrl || '',
      downloadKey,
      download_key: downloadKey,
      r2_object_key: downloadKey,
      downloadFilename: product.download_filename || product.downloadFilename || null,
      storageProvider: product.storage_provider || product.storageProvider || null,
      downloadType: product.download_type || product.downloadType || null,
      fileSize: product.file_size || product.fileSize || null,
      contentType: product.content_type || product.contentType || null,
    }
  }
  const getProducts = useCallback(async () => {
    const response = await request('/api/products')
    return { data: (response.data || []).map(normalize), products: (response.data || []).map(normalize), count: response.data?.length || 0, error: null }
  }, [])
  const getPublishedProducts = useCallback(async () => (await getProducts()).data, [getProducts])
  const getProduct = useCallback(async (id) => {
    if (!id) return null
    const response = await request(`/api/products?id=${encodeURIComponent(id)}`)
    return response.product ? normalize(response.product) : null
  }, [])
  const toRecord = (product) => ({
    ...product,
    thumbnail_path: product.thumbnail || product.image || null,
    drive_url: product.driveUrl || product.drive_url || product.google_drive_url || (product.downloadUrl?.includes('drive.google.com') ? product.downloadUrl : null),
    zip_path: (product.downloadUrl || product.zip_path || '').includes('drive.google.com') ? null : (product.downloadUrl || product.zip_path || null),
    download_key: product.downloadKey || product.download_key || product.r2_object_key || null,
    download_filename: product.downloadFilename || product.download_filename || product.original_filename || null,
    storage_provider: product.storageProvider || product.storage_provider || (product.downloadKey || product.download_key ? 'r2' : 'supabase'),
    download_type: product.downloadType || product.download_type || (product.downloadKey || product.download_key ? 'r2' : 'url'),
    file_size: product.fileSize || product.file_size || null,
    content_type: product.contentType || product.content_type || null,
    demo_video: product.demoVideo || null,
    discount_price: product.discountPrice == null || product.discountPrice === '' ? null : Number(product.discountPrice),
    published: product.status ? product.status === 'published' : Boolean(product.published),
    status: product.status || (product.published ? 'published' : 'draft'),
  })
  const upsertProduct = useCallback(async (product) => {
    const endpoint = product.id ? `/api/products?id=${encodeURIComponent(product.id)}` : '/api/products'
    const response = await request(endpoint, { method: product.id ? 'PUT' : 'POST', body: toRecord(product) })
    return { data: normalize(response.data), error: null }
  }, [])
  const deleteProduct = useCallback(async (id) => { await request(`/api/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' }); return { data: null, error: null } }, [])
  const toggleProductPublish = useCallback(async (id, published) => upsertProduct({ id, published, status: published ? 'published' : 'draft' }), [upsertProduct])
  const getDashboardSummary = useCallback(async () => {
    const response = await request('/api/admin')
    const data = response.data || {}
    return { data: { totalProducts: data.products || 0, totalCustomers: 0, totalSales: 0, todaySales: 0, orders: data.orders || 0, downloads: 0 }, error: null }
  }, [])
  const getRecentProducts = useCallback(async () => { const { data } = await getProducts(); return { data: data.slice(0, 6), error: null } }, [getProducts])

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
      // Data fetching
      getProducts,
      getPublishedProducts,
      getProduct,
      getDashboardSummary,
      getRecentProducts,
      
      // Data mutation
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
  if (!context) throw new Error('useProducts must be used within Products-Provider')
  return context
}
