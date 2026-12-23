import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlay, FiX, FiMaximize2 } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../hooks/useSiteContent'
import { resolveVideoUrl } from '../utils/media'

export default function Hero({ content: suppliedContent }) {
  const { content: loadedContent } = useSiteContent()
  const content = suppliedContent || loadedContent
  const hero = content?.hero || {}
  const showreel = content?.showreel || {}
  const [showreelModalOpen, setShowreelModalOpen] = useState(false)

  const badges = hero.badges || ['Cinematic Editing', 'Motion Graphics', 'Premium Assets']
  const heroVideoSrc = resolveVideoUrl(hero.videoUrl || showreel?.videoUrl || '')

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
              <span className="inline-flex items-center rounded-full border border-[#292630] bg-[#15141B] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#A879FF]">
                {hero.eyebrow || hero.badgeText || 'CREATIVE TECHNOLOGY STUDIO'}
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-[#FFFFFF] leading-[1.08]">
              {hero.heading && hero.heading !== 'ICON EDITZ' ? (
                hero.heading
              ) : (
                <>
                  Make Your Vision <span className="text-[#A879FF]">Stand Out.</span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            {(hero.subtitle || hero.titleLine2) && (
              <p className="text-base sm:text-lg font-medium text-[#AAA6B5]">
                {hero.subtitle || hero.titleLine2}
              </p>
            )}

            {/* Description */}
            <p className="text-sm sm:text-base leading-relaxed text-[#AAA6B5] max-w-xl font-normal">
              {hero.description ||
                'From cinematic video editing to premium creative assets, ICON EDITZ brings everything you need to create powerful visual experiences.'}
            </p>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={hero.primaryUrl || hero.primaryHref || hero.primaryCtaLink || '/store'}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#7547F8] to-[#5B32D6] hover:from-[#8A61FA] hover:to-[#7547F8] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-glow-purple transition-all duration-200"
              >
                <span>{hero.primaryCtaText || hero.primaryLabel || 'Explore Store'}</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-xs">
                  →
                </span>
              </Link>

              <Link
                to={hero.secondaryUrl || hero.secondaryHref || hero.secondaryCtaLink || '/projects'}
                className="inline-flex items-center gap-2 rounded-full border border-[#292630] bg-transparent hover:bg-[#15141B] hover:border-[#7547F8]/50 px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-all duration-200"
              >
                <span>{hero.secondaryCtaText || hero.secondaryLabel || 'View Our Work'}</span>
              </Link>
            </div>

            {/* Badges Row */}
            <div className="flex flex-wrap gap-2 pt-2">
              {badges.map((badge, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#292630] bg-[#15141B] px-3.5 py-1 text-xs font-medium text-[#AAA6B5]"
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
            <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_50%_50%,rgba(117,71,248,0.16),transparent_70%)] blur-2xl" />
            <div
              onClick={() => setShowreelModalOpen(true)}
              className="group relative flex w-full max-w-[460px] items-center justify-center rounded-2xl border border-[#292630] bg-[#15141B] p-3 shadow-xl cursor-pointer hover:border-[#7547F8]/50 transition-colors"
            >
              {heroVideoSrc ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#292630] bg-[#09090D]">
                  <video
                    src={heroVideoSrc}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#09090D]/80 via-[#09090D]/20 to-transparent p-3">
                    <span className="text-[11px] font-semibold text-[#FFFFFF]/90">Showreel Preview</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7547F8] px-3 py-1 text-[11px] font-semibold text-[#FFFFFF] shadow-sm">
                      <FiMaximize2 className="h-3 w-3" />
                      <span>Watch Full</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-xl border border-[#292630] bg-[#09090D] p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <img
                    src="/assets/logos/icon-editz.jpg"
                    alt="ICON EDITZ ALL ROUNDER"
                    decoding="async"
                    fetchPriority="high"
                    className="h-48 sm:h-56 w-auto object-contain rounded-lg"
                  />
                </div>
              )}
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
              className="relative w-full max-w-5xl aspect-video bg-[#15141B] rounded-2xl overflow-hidden border border-[#292630] shadow-2xl"
            >
              <button
                onClick={() => setShowreelModalOpen(false)}
                className="absolute top-4 right-4 z-10 p-3 bg-[#09090D]/85 text-[#FFFFFF] rounded-full hover:bg-[#7547F8] transition-colors"
                aria-label="Close Showreel"
              >
                <FiX className="text-xl" />
              </button>
              <video
                src={heroVideoSrc}
                className="w-full h-full object-contain bg-[#09090D]"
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
