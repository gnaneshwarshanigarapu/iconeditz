import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiMenu, FiX } from 'react-icons/fi'
import { Link, NavLink } from 'react-router-dom'
import { useCmsPage } from '../services/cms'

const navItems = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Store', to: '/store' },
  { label: 'Our Works', to: '/projects' },
  { label: 'Hire From Us', to: '/hire' },
]

const linkClass = ({ isActive }) =>
  `inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
    isActive
      ? 'bg-[#202923] text-[#C4A5FF] border border-[#8B45F7]/45 shadow-[0_0_16px_rgba(139,69,247,0.18)]'
      : 'text-[#B3BDB8] hover:text-[#FFFFFF] hover:bg-[#111A16]'
  }`

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { content } = useCmsPage('home')
  const cms = content.navbar || {}
  const brandName = cms.brandName || cms.brandText || cms.heading || cms.title || 'Icon Editz'
  const logoUrl = cms.logo || cms.logoUrl || cms.imageUrl || cms.thumbnail || '/assets/logos/icon-editz.jpg'
  const editableNavItems = Array.isArray(cms.items) && cms.items.length ? cms.items : navItems
  const closeMenu = () => setIsOpen(false)

  return (
    <>
      <div className="fixed top-5 left-0 z-50 w-full px-4 sm:px-6 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="h-14 rounded-full border border-[#27312D] bg-[#080E0C]/85 px-4 sm:px-6 backdrop-blur-xl shadow-navbar-shadow flex items-center justify-between"
          >
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3" aria-label={`${brandName} home`}>
              <div className="h-8 w-8 rounded-full overflow-hidden border border-[#27312D] flex-shrink-0">
                <img src={logoUrl} alt={brandName} className="h-full w-full object-cover" />
              </div>
              <span className="text-sm font-bold tracking-tight text-[#FFFFFF]">{brandName}</span>
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1.5">
              {editableNavItems.filter((item) => item.visible !== false).map((item, idx) => (
                <NavLink key={idx} to={item.to} end={item.end} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#27312D] bg-[#111A16] text-[#B3BDB8] md:hidden hover:text-[#FFFFFF] hover:border-[#8B45F7]/45 transition-colors"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
            </button>
          </motion.header>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 top-24 z-40 rounded-2xl border border-[#27312D] bg-[#080E0C]/95 p-6 shadow-2xl backdrop-blur-2xl md:hidden"
          >
            <nav className="flex flex-col gap-2">
              {editableNavItems.filter((item) => item.visible !== false).map((item, idx) => (
                <NavLink key={idx} to={item.to} end={item.end} onClick={closeMenu} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
