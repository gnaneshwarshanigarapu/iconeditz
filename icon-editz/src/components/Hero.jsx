import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlay, FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../hooks/useSiteContent'

export default function Hero({ content: suppliedContent }) {
  const { content: loadedContent } = useSiteContent()
  const content = suppliedContent || loadedContent
  const hero = content?.hero || {}
  const showreel = content?.showreel || {}
  const [showreelModalOpen, setShowreelModalOpen] = useState(false)

  const badges = hero.badges || ['Cinematic Editing', 'Motion Graphics', 'Premium Assets']

  if (hero.visible === false) return null
  return (
    <section id="hero" className="relative min-h-[85vh] pt-32 sm:pt-40 pb-20 overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Eyebrow, Headline, Copy & Buttons */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-6 text-left"
          >
            {/* Eyebrow / Tagline */}
            <div>
              <span className="inline-flex items-center rounded-full border border-[#303030] bg-[#252F13] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#C5F542]">
                {hero.eyebrow || hero.badgeText || 'CREATIVE TECHNOLOGY STUDIO'}
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-[#FFFFFF] leading-[1.08]">
              {hero.heading && hero.heading !== 'ICON EDITZ' ? (
                hero.heading
              ) : (
                <>
                  Make Your Vision <span className="text-[#C5F542]">Stand Out.</span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            {(hero.subtitle || hero.titleLine2) && (
              <p className="text-base sm:text-lg font-medium text-[#B9B9B9]">
                {hero.subtitle || hero.titleLine2}
              </p>
            )}

            {/* Description */}
            <p className="text-sm sm:text-base leading-relaxed text-[#B9B9B9] max-w-xl font-normal">
              {hero.description ||
                'From cinematic video editing to premium creative assets, ICON EDITZ brings everything you need to create powerful visual experiences.'}
            </p>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={hero.primaryUrl || hero.primaryHref || hero.primaryCtaLink || '/store'}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C5F542] hover:bg-[#E1FF85] px-7 py-3.5 text-sm font-bold text-[#0A0A0A] shadow-sm transition-all duration-200"
              >
                <span>{hero.primaryCtaText || hero.primaryLabel || 'Explore Store'}</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0A0A0A]/15 text-xs">
                  →
                </span>
              </Link>

              <Link
                to={hero.secondaryUrl || hero.secondaryHref || hero.secondaryCtaLink || '/projects'}
                className="inline-flex items-center gap-2 rounded-full border border-[#303030] bg-transparent hover:bg-[#171717] hover:border-[#C5F542]/60 px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-all duration-200"
              >
                <span>{hero.secondaryCtaText || hero.secondaryLabel || 'View Our Work'}</span>
              </Link>
            </div>

            {/* Badges Row */}
            <div className="flex flex-wrap gap-2 pt-2">
              {badges.map((badge, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#303030] bg-[#171717] px-3.5 py-1 text-xs font-medium text-[#B9B9B9]"
                >
                  {badge}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Icon Editz Logo Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_50%_50%,rgba(197,245,66,0.12),transparent_70%)] blur-2xl" />
            <div
              onClick={() => setShowreelModalOpen(true)}
              className="group relative flex h-[min(380px,calc(100vw-3rem))] w-[min(380px,calc(100vw-3rem))] items-center justify-center rounded-2xl border border-[#303030] bg-[#171717] p-8 shadow-xl cursor-pointer hover:border-[#C5F542]/50 transition-colors"
            >
              {/* Original Logo Displayed Purely */}
              <div className="relative overflow-hidden rounded-xl border border-[#303030] bg-[#0A0A0A] p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/assets/logos/icon-editz.jpg"
                  alt="ICON EDITZ ALL ROUNDER"
                  decoding="async"
                  fetchPriority="high"
                  className="h-48 sm:h-56 w-auto object-contain rounded-lg"
                />

                {/* Play Icon Overlay */}
                <div className="absolute inset-0 bg-[#0A0A0A]/45 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C5F542] hover:bg-[#E1FF85] text-[#0A0A0A] shadow-glow-lime transition-transform duration-300 group-hover:scale-110">
                    <FiPlay className="text-xl ml-1" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Showreel Video Modal */}
      <AnimatePresence>
        {showreelModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-5xl aspect-video bg-[#171717] rounded-2xl overflow-hidden border border-[#303030] shadow-2xl"
            >
              <button
                onClick={() => setShowreelModalOpen(false)}
                className="absolute top-4 right-4 z-10 p-3 bg-[#0A0A0A]/85 text-[#FFFFFF] rounded-full hover:bg-[#C5F542] hover:text-[#0A0A0A] transition-colors"
                aria-label="Close Showreel"
              >
                <FiX className="text-xl" />
              </button>
              <video
                src={resolveVideoUrl(showreel?.videoUrl)}
                poster={resolveMediaUrl(showreel?.thumbnail || showreel?.poster || '/assets/images/og-icon-editz.png')}
                className="w-full h-full object-cover"
                controls
                autoPlay
                playsInline
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
