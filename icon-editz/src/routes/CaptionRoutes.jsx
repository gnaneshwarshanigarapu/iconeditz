// src/routes/CaptionRoutes.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'

/**
 * AI Caption routes disabled on public website.
 * Redirects to homepage. All underlying components and backend APIs are preserved.
 */
export default function CaptionRoutes() {
  return <Navigate to="/" replace />
}
