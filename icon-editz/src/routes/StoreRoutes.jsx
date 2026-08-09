import React, { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Loading from '../components/Loading'
import FutureRoute from '../components/FutureRoute'
import { isEnabled } from '../constants/features'

function safeLazy(importFn) {
  return lazy(async () => {
    try {
      return await importFn()
    } catch (error) {
      if (!sessionStorage.getItem('store_chunk_reload')) {
        sessionStorage.setItem('store_chunk_reload', 'true')
        window.location.reload()
        return new Promise(() => {})
      }
      throw error
    }
  })
}

const Store = safeLazy(() => import('../pages/store/Store'))
const ProductDetail = safeLazy(() => import('../pages/store/ProductDetail'))

export default function StoreRoutes() {
  if (!isEnabled('store')) return <FutureRoute title="Store" />

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Store />} />
        <Route path="/:productId" element={<ProductDetail />} />
      </Routes>
    </Suspense>
  )
}
