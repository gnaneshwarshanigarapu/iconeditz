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

  const badges = hero.badges || ['After Effects', 'Premiere Pro', 'Cinema 4D', 'DaVinci Resolve']

  if (hero.visible === false) return null
  return (
    <section id="hero" className="relative min-h-[90vh] pt-32 sm:pt-40 pb-20 overflow-hidden bg-[#050308]">
      {/* Dynamic Ambient Glow Backdrops */}
      <div className="pointer-events-none absolute top-1/4 right-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,_rgba(139,92,246,0.28),transparent_70%)] blur-[120px]" />
      <div className="pointer-events-none absolute top-10 left-10 -z-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(168,85,247,0.18),transparent_70%)] blur-[100px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Eyebrow, Headline, Copy & Buttons */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-7 text-left"
          >
            {/* Eyebrow / Tagline */}
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.36em] text-purple-400">
                {hero.eyebrow || hero.badgeText || 'PREMIUM CREATIVE STUDIO'}
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-white leading-[1.05]">
              {hero.heading || (
                <>
                  CRAFTING HIGH-IMPACT VIDEO EDITS & MOTION GRAPHICS
                </>
              )}
            </h1>

            {/* Subtitle */}
            {(hero.subtitle || hero.titleLine2) && (
              <p className="text-base sm:text-lg font-medium text-purple-300">
                {hero.subtitle || hero.titleLine2 || 'We turn raw footage into cinematic storytelling.'}
              </p>
            )}

            {/* Description */}
            <p className="text-base leading-relaxed text-text-muted max-w-xl font-normal">
              {hero.description ||
                'Specializing in Instagram Reels, Wedding Highlights, 3D Lyric Videos, and YouTube Motion Graphics.'}
            </p>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={hero.primaryUrl || hero.primaryHref || hero.primaryCtaLink || '/projects'}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-900/50 hover:scale-105 active:scale-95 transition-all"
              >
                <span>{hero.primaryCtaText || hero.primaryLabel || 'Explore Projects'}</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
                  →
                </span>
              </Link>

              <Link
                to={hero.secondaryUrl || hero.secondaryHref || hero.secondaryCtaLink || '/hire'}
                className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-7 py-3.5 text-sm font-semibold text-white hover:bg-purple-500/20 hover:border-purple-400/50 transition-all"
              >
                <span>{hero.secondaryCtaText || hero.secondaryLabel || 'Hire Me'}</span>
              </Link>
            </div>

            {/* Badges Row */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {badges.map((badge, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/70"
                >
                  {badge}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Icon Editz Logo Frame with Glowing Backlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            <div
              onClick={() => setShowreelModalOpen(true)}
              className="group relative flex h-[min(400px,calc(100vw-3rem))] w-[min(400px,calc(100vw-3rem))] items-center justify-center rounded-3xl border border-violet-500/20 bg-white/5 p-8 shadow-[0_24px_70px_rgba(0,0,0,.32)] backdrop-blur-xl cursor-pointer"
            >
              {/* Backlight Glow Behind Card */}
              <div aria-hidden="true" className="absolute inset-8 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,.45),transparent_68%)] blur-2xl pointer-events-none" />

              {/* Icon Editz Brand Logo Container */}
              <div className="relative overflow-hidden rounded-2xl border border-purple-400/30 bg-black/70 p-4 shadow-2xl transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/assets/logos/icon-editz.jpg"
                  alt="ICON EDITZ ALL ROUNDER"
                  decoding="async"
                  fetchPriority="high"
                  className="h-52 sm:h-60 w-auto object-contain rounded-xl"
                />

                {/* Play Icon Overlay for Showreel */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-600/90 text-white shadow-xl shadow-purple-900/80 transition-transform duration-300 group-hover:scale-110">
                    <FiPlay className="text-2xl ml-1" />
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
              className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden border border-purple-500/40 shadow-2xl shadow-purple-900/60"
            >
              <button
                onClick={() => setShowreelModalOpen(false)}
                className="absolute top-4 right-4 z-10 p-3 bg-black/60 text-white rounded-full hover:bg-purple-600 transition-colors"
                aria-label="Close Showreel"
              >
                <FiX className="text-xl" />
              </button>
              <video
                src={showreel?.videoUrl || "https://airzrnsiuzbdugmmcmts.supabase.co/storage/v1/object/public/uploads/videos/1786031466505-37054005-3d-lyrics-video-1.mp4"}
                className="w-full h-full object-cover"
                controls
                autoPlay
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
