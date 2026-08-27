import React, { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  FiGrid,
  FiGlobe,
  FiBriefcase,
  FiBox,
  FiTag,
  FiShoppingBag,
  FiCreditCard,
  FiUsers,
  FiBarChart2,
  FiMessageSquare,
  FiFolder,
  FiSettings,
  FiChevronDown,
  FiLogOut,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiCpu,
  FiShield,
  FiZap,
  FiActivity,
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import Logo from '../common/Logo'

const websiteSubmenu = [
  { label: 'Overview', to: '/admin/content' },
  { label: 'Home Page', to: '/admin/content/homepage' },
  { label: 'About Page', to: '/admin/content/about' },
  { label: 'Services Page', to: '/admin/content/services' },
  { label: 'Projects Page', to: '/admin/content/projects' },
  { label: 'Project Manager', to: '/admin/content/project-manager' },
  { label: 'Store Page', to: '/admin/content/store' },
  { label: 'Hire Page', to: '/admin/content/hire-from-us' },
  { label: 'Footer CMS', to: '/admin/content/footer' },
  { label: 'SEO Defaults', to: '/admin/content/seo' },
]

export default function Sidebar({ mobileOpen = false, onMobileClose, collapsed = false, onToggleCollapse }) {
  const { logout, user } = useAuth()
  const location = useLocation()
  const isWebsiteActive = location.pathname.startsWith('/admin/content')
  const [websiteOpen, setWebsiteOpen] = useState(isWebsiteActive)

  // Close mobile drawer on route change
  useEffect(() => {
    if (onMobileClose) onMobileClose()
  }, [location.pathname])

  const roleKey = user?.role || user?.app_metadata?.role || user?.user_metadata?.role || 'admin'
  const userRoleLabel = roleKey === 'super_admin' ? 'SUPER ADMIN' : roleKey === 'editor' ? 'EDITOR' : roleKey === 'support' ? 'SUPPORT' : 'ADMINISTRATOR'

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-[#171021] text-[#FFFFFF] border-l-2 border-[#8B4DFF]'
        : 'text-[#B8B2C2] hover:bg-[#110D18] hover:text-[#FFFFFF]'
    }`

  const subNavClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#171021] text-[#FFFFFF] border-l-2 border-[#8B4DFF] font-semibold pl-2.5'
        : 'text-[#B8B2C2] hover:bg-[#110D18] hover:text-[#FFFFFF]'
    }`

  const content = (
    <div className="flex h-full flex-col px-3 py-5 text-[#FFFFFF]">
      {/* Brand Header */}
      <div className="mb-6 flex items-center justify-between px-1 shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between w-full min-w-0 gap-2">
            <Logo size="w-8 h-8" className="shrink-0" />
            <span className="shrink-0 rounded-full bg-[#8B4DFF]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8B4DFF] border border-[#8B4DFF]/30 whitespace-nowrap">
              CMS v2
            </span>
          </div>
        ) : (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B4DFF]/15 text-[#8B4DFF] font-bold text-base border border-[#8B4DFF]/30">
            IE
          </div>
        )}
        {mobileOpen && (
          <button
            type="button"
            onClick={onMobileClose}
            className="text-[#777080] hover:text-[#FFFFFF] lg:hidden"
          >
            <FiX className="text-xl" />
          </button>
        )}
      </div>

      {/* 12 Sidebar Menu Items */}
      <nav className="custom-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto pr-1">
        {/* 1. Dashboard */}
        <NavLink to="/admin/dashboard" className={navClass} title="Dashboard">
          <FiGrid className="text-base shrink-0 text-[#8B5CF6]" />
          {!collapsed && <span>Dashboard</span>}
        </NavLink>

        {/* 1b. Live Visitors */}
        <NavLink to="/admin/analytics/visitors" className={navClass} title="Live Visitor Analytics">
          <FiActivity className="text-base shrink-0 text-[#8B5CF6]" />
          {!collapsed && (
            <div className="flex items-center justify-between w-full">
              <span>Live Visitors</span>
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse" />
            </div>
          )}
        </NavLink>

        {/* 2. Website CMS Accordion */}
        <div>
          <button
            type="button"
            onClick={() => setWebsiteOpen(!websiteOpen)}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
              isWebsiteActive
                ? 'bg-[#171021] text-[#FFFFFF] border-l-2 border-[#8B4DFF]'
                : 'text-[#B8B2C2] hover:bg-[#110D18] hover:text-[#FFFFFF]'
            }`}
            title="Website CMS"
          >
            <div className="flex items-center gap-3">
              <FiGlobe className="text-base shrink-0 text-[#8B4DFF]" />
              {!collapsed && <span>Website</span>}
            </div>
            {!collapsed && (
              <FiChevronDown
                className={`text-xs transition-transform duration-200 ${websiteOpen ? 'rotate-180 text-[#FFFFFF]' : 'text-[#777080]'}`}
              />
            )}
          </button>

          {!collapsed && websiteOpen && (
            <div className="mt-1 ml-4 flex flex-col gap-1 border-l border-[#292033] pl-3">
              {websiteSubmenu.map((sub) => (
                <NavLink key={sub.to} to={sub.to} className={subNavClass}>
                  <span>{sub.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* 3. Products / Assets */}
        <NavLink to="/admin/products" className={navClass} title="Products / Assets">
          <FiBox className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Products / Assets</span>}
        </NavLink>

        {/* 4. Coupons & Offers */}
        <NavLink to="/admin/coupons" className={navClass} title="Coupons & Offers">
          <FiTag className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Coupons & Offers</span>}
        </NavLink>

        {/* 5. Orders */}
        <NavLink to="/admin/orders" className={navClass} title="Orders">
          <FiShoppingBag className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Orders</span>}
        </NavLink>

        {/* 6. Payment Attempts */}
        <NavLink to="/admin/payment-attempts" className={navClass} title="Payment Attempts">
          <FiCreditCard className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Payment Attempts</span>}
        </NavLink>

        {/* 7. Customers */}
        <NavLink to="/admin/customers" className={navClass} title="Customers">
          <FiUsers className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Customers</span>}
        </NavLink>

        {/* 7b. Potential Customers / Remarketing */}
        <NavLink to="/admin/marketing/price-viewers" className={navClass} title="Potential Customers">
          <FiZap className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Potential Customers</span>}
        </NavLink>

        {/* 8. Reports */}
        <NavLink to="/admin/reports" className={navClass} title="Reports">
          <FiBarChart2 className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Reports</span>}
        </NavLink>

        {/* 9. Enquiries */}
        <NavLink to="/admin/enquiries" className={navClass} title="Enquiries">
          <FiMessageSquare className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Enquiries</span>}
        </NavLink>

        {/* 10. AI Assistant & FAQs */}
        <NavLink to="/admin/ai" className={navClass} title="AI Assistant & FAQs">
          <FiCpu className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>AI Assistant & FAQs</span>}
        </NavLink>

        {/* 11. Media Library */}
        <NavLink to="/admin/media" className={navClass} title="Media Library">
          <FiFolder className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Media Library</span>}
        </NavLink>

        {/* 11b. Admins Management */}
        <NavLink to="/admin/admins" className={navClass} title="Admins Management">
          <FiShield className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Admins Management</span>}
        </NavLink>

        {/* 12. Settings */}
        <NavLink to="/admin/settings" className={navClass} title="Settings">
          <FiSettings className="text-base shrink-0 text-[#8B4DFF]" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </nav>

      {/* Collapse Desktop Toggle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="hidden lg:flex items-center justify-center gap-2 my-2 py-1.5 rounded-xl border border-[#292033] bg-[#110D18] text-xs text-[#777080] hover:text-[#FFFFFF] transition-all"
        title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {collapsed ? <FiChevronRight /> : <><FiChevronLeft /> <span>Collapse Menu</span></>}
      </button>

      {/* User Footer & Logout */}
      <div className="mt-2 pt-3 border-t border-[#292033] shrink-0 flex flex-col gap-2">
        <NavLink to="/admin/profile" className="flex items-center gap-3 px-1 py-1 rounded-xl hover:bg-[#110D18] transition" title="View Profile & Security">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8B4DFF]/20 text-xs font-bold text-[#8B4DFF] border border-[#8B4DFF]/30 shrink-0">
            {user?.email?.[0]?.toUpperCase() || 'A'}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="truncate text-xs font-semibold text-[#FFFFFF]">{user?.email || 'admin@iconeditz.com'}</span>
              <span className="text-[10px] text-[#777080] uppercase tracking-wider">{userRoleLabel}</span>
            </div>
          )}
        </NavLink>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/20 transition-all duration-200"
          title="Sign Out"
        >
          <FiLogOut />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden h-screen border-r border-[#292033] bg-[#070509] backdrop-blur-xl transition-all duration-300 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        >
          <div
            className="h-full w-72 bg-[#070509] border-r border-[#292033]"
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </div>
        </div>
      )}
    </>
  )
}
