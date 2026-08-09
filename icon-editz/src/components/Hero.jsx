import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiArrowRight, FiInstagram, FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../hooks/useSiteContent'

export default function Hero() {
  const { content } = useSiteContent()
  const hero = content?.hero || {}
  const showreel = content?.showreel || {}
  const [showreelModalOpen, setShowreelModalOpen] = useState(false)

  return (
    <section id="hero" className="relative min-h-screen pt-36 sm:pt-44 pb-20 overflow-hidden bg-[#050308]">
      {/* Soft Purple Ambient Backlight */}
      <div className="absolute top-1/3 right-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-purple-900/25 blur-[150px] pointer-events-none" />
      <div className="absolute top-20 left-10 -z-10 h-72 w-72 rounded-full bg-violet-900/15 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Headline, Copy & Buttons */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-8 text-left"
          >
            {/* Large White Headline matching reference */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
              Transform your<br />
              creative vision into<br />
              reality.
            </h1>

            {/* Subtitle text matching reference */}
            <p className="text-base sm:text-lg text-white/70 max-w-xl leading-relaxed font-normal">
              {hero.description ||
                'Master professional video editing skills with our comprehensive courses. Learn industry-standard techniques, creative storytelling, and advanced workflows that bring your ideas to life.'}
            </p>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/store"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#7c3aed] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/50 hover:bg-[#6d28d9] active:scale-95 transition-all"
              >
                <span>Get started</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
                  →
                </span>
              </Link>

              <a
                href="https://www.instagram.com/icon._editz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-all"
              >
                <FiInstagram className="text-base text-white/90" />
                <span>Follow us</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Smartphone Mockup Matching Reference Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            {/* Backlight Glow Behind Phone */}
            <div className="absolute inset-0 scale-90 rounded-full bg-purple-600/30 blur-[110px] pointer-events-none" />

            {/* Smartphone Device Mockup */}
            <div className="relative w-[320px] sm:w-[350px] rounded-[48px] border-[5px] border-[#251b3a] bg-[#0c0618] p-4 shadow-2xl shadow-purple-950/90 backdrop-blur-2xl">
              {/* Notch Bar */}
              <div className="mx-auto mb-4 h-4 w-28 rounded-full bg-black/90 flex items-center justify-center">
                <div className="h-1.5 w-10 rounded-full bg-white/10" />
              </div>

              {/* Account Handle Header */}
              <div className="text-center border-b border-white/10 pb-3">
                <p className="text-xs font-bold text-white tracking-wide">icon._editz</p>
              </div>

              {/* Profile Card Info */}
              <div className="space-y-4 px-2 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-purple-500/40 p-0.5 shrink-0">
                    <img src="/assets/logos/icon-editz.jpg" alt="Icon Editz Profile" className="h-full w-full rounded-full object-cover" />
                  </div>

                  <div className="flex flex-1 justify-around text-center">
                    <div>
                      <p className="text-sm font-extrabold text-white">5,325</p>
                      <p className="text-[10px] text-white/50">followers</p>
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-white">50+</p>
                      <p className="text-[10px] text-white/50">following</p>
                    </div>
                  </div>
                </div>

                {/* Name & Bio */}
                <div className="space-y-1 text-xs text-white/80">
                  <h3 className="font-bold text-white text-sm">Icon Editz</h3>
                  <p className="text-[11px] leading-tight text-white/60">
                    DOP | Filmmaker | Video Editor<br />
                    Motion Designer | Color Grading<br />
                    Graphic Design & Presets
                  </p>
                  <p className="text-[10px] text-purple-400 font-medium pt-0.5">
                    youtube.com/@iconeditz143
                  </p>
                </div>

                {/* Follow Button */}
                <a
                  href="https://www.instagram.com/icon._editz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-2.5 rounded-2xl bg-[#7c3aed] text-xs font-bold text-white shadow-md shadow-purple-900/50 hover:bg-[#6d28d9] transition-colors"
                >
                  Follow
                </a>

                {/* 3 Reel / Post Cards Grid */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-b from-purple-900/60 to-purple-950/90 border border-purple-500/20 p-2 flex flex-col justify-between">
                    <span className="rounded bg-black/60 px-1 py-0.5 text-[7px] font-bold text-white uppercase self-start">REEL</span>
                    <div>
                      <p className="text-[9px] font-bold text-white uppercase">EDIT REEL</p>
                      <p className="text-[7px] text-white/60 line-clamp-1">Cinematic editing reel</p>
                    </div>
                  </div>

                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-b from-fuchsia-900/60 to-purple-950/90 border border-purple-500/20 p-2 flex flex-col justify-between">
                    <span className="rounded bg-purple-600 px-1 py-0.5 text-[7px] font-bold text-white uppercase self-start">POST</span>
                    <div>
                      <p className="text-[9px] font-bold text-white uppercase">BTS</p>
                      <p className="text-[7px] text-white/60 line-clamp-1">Behind the scenes</p>
                    </div>
                  </div>

                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-b from-indigo-900/60 to-purple-950/90 border border-purple-500/20 p-2 flex flex-col justify-between">
                    <span className="rounded bg-black/60 px-1 py-0.5 text-[7px] font-bold text-white uppercase self-start">VIDEO</span>
                    <div>
                      <p className="text-[9px] font-bold text-white uppercase">DRONE</p>
                      <p className="text-[7px] text-white/60 line-clamp-1">Drone shot preview</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Showreel Modal */}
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
