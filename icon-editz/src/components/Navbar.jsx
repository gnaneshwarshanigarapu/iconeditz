import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiMenu, FiX } from 'react-icons/fi'
import { Link, NavLink } from 'react-router-dom'

const navItems = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Store', to: '/store' },
]

const linkClass = ({ isActive }) =>
  `inline-flex h-9 items-center justify-center rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
    isActive
      ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-900/40 border border-violet-400/30'
      : 'text-text-muted hover:text-white hover:bg-white/5'
  }`

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const closeMenu = () => setIsOpen(false)

  return (
    <>
      <div className="fixed top-5 left-0 z-50 w-full px-4">
        <div className="mx-auto max-w-5xl">
          <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="h-14 rounded-full border border-purple-500/20 bg-[#0d0718]/90 px-4 sm:px-6 backdrop-blur-xl shadow-2xl shadow-purple-950/50 flex items-center justify-between"
          >
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5" aria-label="ICON EDITZ home">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 p-0.5 shadow-md shadow-purple-900/50 flex items-center justify-center">
                <img src="/assets/logos/icon-editz.jpg" alt="ICON EDITZ" className="h-full w-full rounded-full object-cover" />
              </div>
              <span className="text-sm font-extrabold tracking-wider text-white uppercase">ICON EDITZ</span>
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/hire"
                className={({ isActive }) =>
                  `ml-2 inline-flex h-9 items-center justify-center rounded-full bg-white/10 px-5 text-sm font-bold text-white border border-white/15 hover:bg-white/20 transition-all ${
                    isActive ? 'bg-violet-600 border-violet-400' : ''
                  }`
                }
              >
                Hire From Us
              </NavLink>
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              className="md:hidden rounded-full p-2 text-white hover:bg-white/10"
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
              className="border-b border-purple-500/20 bg-[#0d0718] px-6 pb-8 pt-24 shadow-2xl"
            >
              <nav aria-label="Mobile navigation" className="mx-auto flex max-w-sm flex-col items-center gap-4">
                {navItems.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} onClick={closeMenu} className={linkClass}>
                    {item.label}
                  </NavLink>
                ))}
                <NavLink
                  to="/hire"
                  onClick={closeMenu}
                  className="w-full text-center py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 font-bold text-white shadow-lg shadow-purple-900/50"
                >
                  Hire From Us
                </NavLink>
              </nav>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
