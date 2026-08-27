import React, { lazy, Suspense } from 'react'
import { Navigate, Routes, Route } from 'react-router-dom'
import Loading from '../components/Loading'
import AdminProtectedRoute from '../components/AdminProtectedRoute'
import AdminLayout from '../layouts/AdminLayout'

const AdminLogin = lazy(() => import('../pages/AdminLogin'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const WebsitePagesPage = lazy(() => import('../pages/admin/WebsitePagesPage'))
const MediaLibraryPage = lazy(() => import('../pages/admin/MediaLibraryPage'))
const OrdersPage = lazy(() => import('../pages/admin/OrdersPage'))
const PaymentAttemptsPage = lazy(() => import('../pages/admin/PaymentAttemptsPage'))
const CustomersPage = lazy(() => import('../pages/admin/CustomersPage'))
const CouponsPage = lazy(() => import('../pages/admin/CouponsPage'))
const ReportsPage = lazy(() => import('../pages/admin/ReportsPage'))
const EnquiriesPage = lazy(() => import('../pages/admin/EnquiriesPage'))
const ProductList = lazy(() => import('../pages/admin/products/ProductList'))
const AddProduct = lazy(() => import('../pages/admin/products/AddProduct'))
const EditProduct = lazy(() => import('../pages/admin/products/EditProduct'))
const CategoriesPage = lazy(() => import('../pages/admin/CategoriesPage'))
const PageContentCms = lazy(() => import('../pages/admin/PageContentCms'))
const SingletonContentCms = lazy(() => import('../pages/admin/SingletonContentCms'))
const Settings = lazy(() => import('../pages/admin/Settings'))
const DatabaseHealthPage = lazy(() => import('../pages/admin/DatabaseHealthPage'))
const HireRequestsPage = lazy(() => import('../pages/admin/HireRequestsPage'))
const AiAdminPage = lazy(() => import('../pages/admin/AiAdminPage'))
const ProjectManagerPage = lazy(() => import('../pages/admin/ProjectManagerPage'))
const AdminManagementPage = lazy(() => import('../pages/admin/AdminManagementPage'))
const AdminProfilePage = lazy(() => import('../pages/admin/AdminProfilePage'))
const PriceViewersPage = lazy(() => import('../pages/admin/PriceViewersPage'))
const VisitorAnalyticsPage = lazy(() => import('../pages/admin/VisitorAnalyticsPage'))

function AdminPage({ title, children }) {
  return (
    <AdminProtectedRoute>
      <AdminLayout title={title}>{children}</AdminLayout>
    </AdminProtectedRoute>
  )
}

export default function AdminRoutes() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

        {/* Core Sidebar Modules */}
        <Route path="/dashboard" element={<AdminPage title="Enterprise Dashboard"><AdminDashboard /></AdminPage>} />
        <Route path="/analytics/visitors" element={<AdminPage title="Live Visitor Analytics"><VisitorAnalyticsPage /></AdminPage>} />
        <Route path="/visitors" element={<Navigate to="/admin/analytics/visitors" replace />} />
        <Route path="/content" element={<AdminPage title="Website Pages Overview"><WebsitePagesPage /></AdminPage>} />
        <Route path="/services" element={<Navigate to="/admin/content/services" replace />} />
        <Route path="/products" element={<AdminPage title="Products / Assets"><ProductList /></AdminPage>} />
        <Route path="/coupons" element={<AdminPage title="Coupons & Offers"><CouponsPage /></AdminPage>} />
        <Route path="/marketing/price-viewers" element={<AdminPage title="Potential Customers"><PriceViewersPage /></AdminPage>} />
        <Route path="/orders" element={<AdminPage title="Customer Orders"><OrdersPage /></AdminPage>} />
        <Route path="/payment-attempts" element={<AdminPage title="Payment Attempts"><PaymentAttemptsPage /></AdminPage>} />
        <Route path="/customers" element={<AdminPage title="Customer Profiles"><CustomersPage /></AdminPage>} />
        <Route path="/reports" element={<AdminPage title="Reports & Analytics"><ReportsPage /></AdminPage>} />
        <Route path="/enquiries" element={<AdminPage title="Customer Enquiries"><EnquiriesPage /></AdminPage>} />
        <Route path="/media" element={<AdminPage title="Media Asset Library"><MediaLibraryPage /></AdminPage>} />
        <Route path="/settings" element={<AdminPage title="System Settings"><Settings /></AdminPage>} />

        {/* Website CMS Sub-editors */}
        <Route path="/content/homepage" element={<AdminPage title="Home Page CMS"><PageContentCms page="Homepage" sections={['Navbar', 'Hero', 'Showreel', 'Services', 'Projects', 'Instagram Community', 'Tools', 'Testimonials', 'FAQ', 'CTA', 'SEO']} /></AdminPage>} />
        <Route path="/content/about" element={<AdminPage title="About Page CMS"><PageContentCms page="About Page" sections={['Hero', 'Story', 'Skills', 'Stats', 'Timeline', 'Tools', 'CTA', 'SEO']} /></AdminPage>} />
        <Route path="/content/services" element={<AdminPage title="Services Page CMS"><PageContentCms page="Services Page" sections={['Hero', 'Services', 'Process', 'Features', 'Industries', 'Tools', 'Pricing', 'FAQ', 'Testimonials', 'CTA', 'SEO']} /></AdminPage>} />
        <Route path="/content/projects" element={<AdminPage title="Projects Page CMS"><PageContentCms page="Projects Page" sections={['Hero', 'Portfolio', 'CTA', 'SEO']} /></AdminPage>} />
        <Route path="/content/project-manager" element={<AdminPage title="Project Manager"><ProjectManagerPage /></AdminPage>} />
        <Route path="/content/store" element={<AdminPage title="Store Page CMS"><PageContentCms page="Store Page" sections={['Hero', 'FAQ', 'CTA', 'SEO']} /></AdminPage>} />
        <Route path="/content/hire-from-us" element={<AdminPage title="Hire Page CMS"><PageContentCms page="Hire From Us Page" sections={['Hero', 'Contact', 'Form', 'Services', 'Process', 'FAQ', 'CTA', 'SEO']} /></AdminPage>} />
        <Route path="/content/footer" element={<AdminPage title="Footer CMS"><SingletonContentCms table="footer_content" title="Footer CMS" /></AdminPage>} />
        <Route path="/content/seo" element={<AdminPage title="SEO Defaults"><SingletonContentCms table="settings" title="SEO Defaults" /></AdminPage>} />

        {/* Product Sub-routes */}
        <Route path="/products/add" element={<AdminPage title="Add Product Asset"><AddProduct /></AdminPage>} />
        <Route path="/products/:id/edit" element={<AdminPage title="Edit Product Asset"><EditProduct /></AdminPage>} />
        <Route path="/categories" element={<AdminPage title="Categories"><CategoriesPage /></AdminPage>} />

        {/* Additional Admin Tools */}
        <Route path="/admins" element={<AdminPage title="Administrator Management"><AdminManagementPage /></AdminPage>} />
        <Route path="/profile" element={<AdminPage title="Admin Profile & Security"><AdminProfilePage /></AdminPage>} />
        <Route path="/ai" element={<AdminPage title="AI Assistant & FAQs"><AiAdminPage /></AdminPage>} />
        <Route path="/hire-requests" element={<AdminPage title="Hire Inquiries"><HireRequestsPage /></AdminPage>} />
        <Route path="/health" element={<AdminPage title="Database Health"><DatabaseHealthPage /></AdminPage>} />
      </Routes>
    </Suspense>
  )
}
