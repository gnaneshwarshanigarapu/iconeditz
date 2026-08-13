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
  { label: 'AI Captions', to: '/tools/tanglish-caption' },
  { label: 'Our Works', to: '/projects' },
  { label: 'Hire From Us', to: '/hire' },
]

const linkClass = ({ isActive }) =>
  `inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
    isActive
      ? 'bg-[#8B4DFF]/15 text-[#8B4DFF] border border-[#8B4DFF]/40'
      : 'text-[#A6ADA8] hover:text-[#F5F5F7] hover:bg-[#151C18]'
  }`

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { content } = useCmsPage('home')
  const cms = content.navbar || {}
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
            className="h-14 rounded-full border border-[#242D28] bg-[#080D0B]/95 px-4 sm:px-6 backdrop-blur-xl shadow-xl flex items-center justify-between"
          >
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3" aria-label="Icon Editz home">
              <div className="h-8 w-8 rounded-full overflow-hidden border border-[#242D28] flex-shrink-0">
                <img src="/assets/logos/icon-editz.jpg" alt="Icon Editz" className="h-full w-full object-cover" />
              </div>
              <span className="text-sm font-bold tracking-tight text-[#F5F5F7]">Icon Editz</span>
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
              onClick={() => setIsOpen((open) => !open)}
              className="md:hidden rounded-full p-2 text-[#F5F5F7] hover:bg-[#151C18]"
              aria-label="Toggle navigation"
              aria-expanded={isOpen}
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={isOpen ? 'close' : 'menu'}
                  initial={{ opacity: 0, rotate: -90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 90 }}
                  className="block"
                >
                  {isOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.header>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMenu}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md md:hidden"
          >
            <motion.aside
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              onClick={(event) => event.stopPropagation()}
              className="border-b border-[#242D28] bg-[#080D0B] px-6 pb-8 pt-24 shadow-2xl"
            >
              <nav aria-label="Mobile navigation" className="mx-auto flex max-w-sm flex-col items-center gap-3">
                {editableNavItems.filter((item) => item.visible !== false).map((item, idx) => (
                  <NavLink key={idx} to={item.to} end={item.end} onClick={closeMenu} className={linkClass}>
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
