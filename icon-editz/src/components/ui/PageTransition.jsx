import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'

const isHomeOrStore = (pathname) => {
  if (!pathname) return false
  if (pathname === '/') return true
  if (pathname === '/store' || pathname.startsWith('/store/')) return true
  return false
}

export default function PageTransition({ children }) {
  const location = useLocation()
  const [displayChildren, setDisplayChildren] = useState(children)

  useEffect(() => {
    setDisplayChildren(children)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [children, location.key])

  const shouldAnimate = isHomeOrStore(location.pathname)

  if (!shouldAnimate) {
    return <div className="min-h-screen">{displayChildren}</div>
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="min-h-screen"
      >
        {displayChildren}
      </motion.div>
    </AnimatePresence>
  )
}
