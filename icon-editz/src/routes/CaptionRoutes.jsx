// src/routes/CaptionRoutes.jsx
import React, { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import LoadingScreen from '../components/ui/LoadingScreen'

function safeLazy(importFn) {
  return lazy(async () => {
    try {
      return await importFn()
    } catch (error) {
      if (!sessionStorage.getItem('caption_chunk_reload')) {
        sessionStorage.setItem('caption_chunk_reload', 'true')
        window.location.reload()
        return new Promise(() => {})
      }
      throw error
    }
  })
}

const TanglishCaptionDashboard = safeLazy(() => import('../pages/tools/TanglishCaptionDashboard'))
const CaptionHistory = safeLazy(() => import('../pages/tools/CaptionHistory'))
const CaptionEditor = safeLazy(() => import('../pages/tools/CaptionEditor'))

export default function CaptionRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/" element={<TanglishCaptionDashboard />} />
        <Route path="/history" element={<CaptionHistory />} />
        <Route path="/editor/:id" element={<TanglishCaptionDashboard />} />
      </Routes>
    </Suspense>
  )
}
