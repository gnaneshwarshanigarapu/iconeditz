import React, { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  FiBell,
  FiExternalLink,
  FiSearch,
  FiMenu,
  FiUser,
  FiLogOut,
  FiShield,
  FiCheck,
  FiClock,
  FiX,
  FiSettings,
  FiKey,
  FiUsers,
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'

const pathMap = {
  dashboard: 'Dashboard',
  products: 'Products & Assets',
  services: 'Services',
  add: 'Create Product',
  edit: 'Edit Product',
  categories: 'Categories',
  content: 'Website CMS',
  homepage: 'Home Page',
  about: 'About Page',
  projects: 'Projects Page',
  store: 'Store Page',
  'hire-from-us': 'Hire Page',
  footer: 'Footer CMS',
  seo: 'SEO Defaults',
  coupons: 'Coupons & Offers',
  orders: 'Orders',
  'payment-attempts': 'Payment Attempts',
  customers: 'Customers',
  reports: 'Reports & Analytics',
  enquiries: 'Enquiries',
  media: 'Media Library',
  settings: 'Settings',
  health: 'Database Health',
  admins: 'Admin Users',
}

const mockNotifications = [
  { id: 1, title: 'New Order Received', desc: 'Order #ORD-9842 verified for ₹1,499', time: '5m ago', unread: true },
  { id: 2, title: 'Payment Attempt Failed', desc: 'Razorpay payment timed out for user@email.com', time: '20m ago', unread: true },
  { id: 3, title: 'New Customer Registered', desc: 'shanigarapugnaneshwar143@gmail.com joined', time: '1h ago', unread: false },
]

export default function Header({ title = 'Dashboard', eyebrow = 'Enterprise CMS', onMobileMenuClick }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const segments = pathname.split('/').filter(Boolean)
  const crumbs = segments.map((part) => pathMap[part] || part.replace(/-/g, ' '))

  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState(mockNotifications)

  const notifRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const unreadCount = notifications.filter((n) => n.unread).length

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const userEmail = user?.email || 'pranvithwebsite@gmail.com'
  const userName = user?.user_metadata?.full_name || 'Admin'
  const userRole = user?.app_metadata?.role || user?.user_metadata?.role || 'super_admin'

  return (
    <header className="sticky top-0 z-30 border-b border-[#292033] bg-[#070509]/95 backdrop-blur-xl px-4 py-3.5 sm:px-6 xl:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile Toggle + Breadcrumb & Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMobileMenuClick}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292033] bg-[#110D18] text-[#FFFFFF] lg:hidden hover:bg-[#171021]"
          >
            <FiMenu className="text-xl" />
          </button>

          <div>
            <div className="flex items-center gap-2 text-xs text-[#777080]">
              <span className="font-semibold uppercase tracking-wider text-[#8B4DFF]">{eyebrow}</span>
              <span>/</span>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 capitalize">
                {crumbs.map((crumb, idx) => (
                  <React.Fragment key={`${crumb}-${idx}`}>
                    <span className={idx === crumbs.length - 1 ? 'font-semibold text-[#FFFFFF]' : 'text-[#777080]'}>
                      {crumb}
                    </span>
                    {idx < crumbs.length - 1 && <span className="text-[#292033]">›</span>}
                  </React.Fragment>
                ))}
              </nav>
            </div>
            <h1 className="mt-0.5 text-xl font-bold text-[#FFFFFF] sm:text-2xl">{title}</h1>
          </div>
        </div>

        {/* Right: Search + Notifications + Profile + Logout / Store Link */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Search Box (Matches Rules) */}
          <div className="relative hidden w-56 md:block">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777080] text-sm" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search everywhere..."
              className="w-full rounded-xl border border-[#292033] bg-[#110D18] pl-9 pr-4 py-2 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF] transition-all"
            />
          </div>

          {/* Notifications Button */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#292033] bg-[#110D18] text-[#B8B2C2] transition-colors hover:text-[#FFFFFF] hover:bg-[#171021]"
              title="Notifications"
            >
              <FiBell className="text-base" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#8B4DFF] animate-pulse" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-2xl backdrop-blur-xl z-50">
                <div className="flex items-center justify-between pb-3 border-b border-[#292033]">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-[#FFFFFF] text-sm">Notifications</h4>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-[#8B4DFF]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8B4DFF]">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-medium text-[#8B4DFF] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>

                <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-xl border transition-all ${
                        n.unread ? 'bg-[#8B4DFF]/10 border-[#8B4DFF]/30' : 'bg-[#171021] border-[#292033]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-[#FFFFFF] mb-1">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-[#777080] flex items-center gap-1">
                          <FiClock /> {n.time}
                        </span>
                      </div>
                      <p className="text-xs text-[#B8B2C2]">{n.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar Icon Button */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292033] bg-[#110D18] text-[#B8B2C2] hover:text-[#FFFFFF] hover:bg-[#171021] transition-all"
              title="Admin Profile Menu"
            >
              <FiUser className="text-lg" />
            </button>

            {/* Profile Popover / Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-2xl backdrop-blur-2xl z-50 space-y-4">
                {/* Popover Header with Shield Icon */}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292033] bg-[#171021] text-[#8B4DFF] shrink-0">
                    <FiShield className="text-lg" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold text-[#FFFFFF] leading-tight">{userName}</p>
                    <p className="text-xs text-[#777080] truncate mt-0.5 font-mono">{userEmail}</p>
                  </div>
                </div>

                {/* Role & Status Card Box */}
                <div className="rounded-xl border border-[#292033] bg-[#171021] p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#777080]">Role</span>
                    <span className="font-mono text-[#FFFFFF] font-semibold">{userRole}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#777080]">Status</span>
                    <span className="font-bold text-[#22C55E]">Active</span>
                  </div>
                </div>

                {/* Menu Actions */}
                <div className="space-y-1.5 pt-1 text-xs">
                  <Link
                    to="/admin/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 rounded-xl border border-[#292033] bg-[#171021] px-3.5 py-2.5 text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-colors font-medium"
                  >
                    <FiKey className="text-[#8B4DFF]" />
                    <span>Change Password</span>
                  </Link>

                  <Link
                    to="/admin/admins"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 rounded-xl border border-[#292033] bg-[#171021] px-3.5 py-2.5 text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-colors font-medium"
                  >
                    <FiUsers className="text-[#8B4DFF]" />
                    <span>Manage Admins</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false)
                      logout()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-[#EF4444] hover:bg-[#EF4444]/20 transition-colors font-bold mt-2"
                  >
                    <FiLogOut />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Logout Top Right Button */}
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/20 transition-all"
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}
