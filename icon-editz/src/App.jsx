import React, { useEffect, useRef } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import ProjectsPage from './pages/ProjectsPage'
import ProductsPage from './pages/ProductsPage'
import HireFromUsPage from './pages/HireFromUsPage'
import LegalPage from './pages/LegalPage'
import NotFoundPage from './pages/NotFoundPage'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import StoreRoutes from './routes/StoreRoutes'
import AdminRoutes from './routes/AdminRoutes'
import PaymentRoutes from './routes/PaymentRoutes'
import { ProductsProvider } from './features/admin/productsStore.jsx'
import { AuthProvider } from './hooks/useAuth.jsx'
import { LoadingProvider } from './components/loading/LoadingProvider'
import PageTransition from './components/ui/PageTransition'
import ErrorBoundary from './components/ui/ErrorBoundary'
import SkipLink from './components/ui/SkipLink'
import { trackPageView } from './utils/tracking'
import { initMetaPixel } from './lib/metaPixel'
import { initGA4 } from './lib/ga4'
import { initVisitorTracking } from './lib/visitorTracker'
import Analytics from './components/Analytics'
import ChatWidget from './components/chatbot/ChatWidget'
import './styles/global.css'

function AppChrome() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const lastTrackedLocation = useRef('')

  useEffect(() => {
    const currentPath = location.pathname + location.search
    if (lastTrackedLocation.current !== currentPath) {
      lastTrackedLocation.current = currentPath
      trackPageView(currentPath)
    }
  }, [location.pathname, location.search])

  return (
    <>
      {!isAdminRoute && <SkipLink />}
      {!isAdminRoute && <Navbar />}
      <div className="min-h-screen bg-background text-text">
        <main id="main-content" className="min-h-screen w-full">
          <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/hire" element={<HireFromUsPage />} />
              <Route path="/hire-from-us" element={<HireFromUsPage />} />
              <Route path="/contact" element={<HireFromUsPage />} />
              <Route path="/legal/:slug" element={<LegalPage />} />
              <Route path="/store/*" element={<StoreRoutes />} />
              <Route path="/payments/*" element={<PaymentRoutes />} />
              <Route path="/admin/*" element={<AdminRoutes />} />
              <Route path="/tools/tanglish-caption/*" element={<Navigate to="/" replace />} />
              <Route path="/captions" element={<Navigate to="/" replace />} />
              <Route path="/ai-captions" element={<Navigate to="/" replace />} />
              <Route path="/caption-editor" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </PageTransition>
        </main>
        {!isAdminRoute && <Footer />}
        {!isAdminRoute && <ChatWidget />}
      </div>
    </>
  )
}

export default function App() {
  useEffect(() => {
    initMetaPixel()
    initGA4()
    initVisitorTracking()
  }, [])

  return (
    <Router>
      <ProductsProvider>
        <AuthProvider>
          <LoadingProvider>
            <ErrorBoundary>
              <Analytics />
              <AppChrome />
            </ErrorBoundary>
          </LoadingProvider>
        </AuthProvider>
      </ProductsProvider>
    </Router>
  )
}
