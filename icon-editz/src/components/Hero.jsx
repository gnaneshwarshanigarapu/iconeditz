import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlay, FiArrowRight, FiInstagram, FiX, FiCheckCircle } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../hooks/useSiteContent'

export default function Hero() {
  const { content } = useSiteContent()
  const hero = content?.hero || {}
  const showreel = content?.showreel || {}
  const [showreelModalOpen, setShowreelModalOpen] = useState(false)

  return (
    <section id="hero" className="relative min-h-screen pt-28 pb-16 overflow-hidden bg-[#050308]">
      {/* Background Purple Ambient Light & Grid */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -z-10 h-[500px] w-[800px] rounded-full bg-purple-900/20 blur-[140px] pointer-events-none" />
      <div className="absolute top-10 right-10 -z-10 h-72 w-72 rounded-full bg-violet-600/15 blur-[100px] pointer-events-none" />
      <div className="purple-grid absolute inset-0 -z-10 opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Heading & Copy */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-8 text-center lg:text-left"
          >
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-950/40 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-purple-300">
                PREMIUM CREATIVE STUDIO
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.1]">
              Transform your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-indigo-300">creative vision</span> into reality.
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
              {hero.description ||
                'Master professional video editing skills, motion graphics, and creative workflows with Icon Editz. Learn industry-standard techniques, cinematic storytelling, and digital asset presets that bring your ideas to life.'}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                to="/store"
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-purple-900/50 hover:shadow-purple-900/80 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <span>Shop Creative Assets</span>
                <FiArrowRight className="text-base" />
              </Link>

              <button
                type="button"
                onClick={() => setShowreelModalOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full border border-purple-500/30 bg-white/5 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/10 hover:border-purple-400 active:scale-95 transition-all"
              >
                <FiPlay className="text-purple-400 fill-purple-400 text-sm" />
                <span>Watch Showreel</span>
              </button>

              <a
                href="https://www.instagram.com/icon._editz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3.5 text-sm font-semibold text-text-muted hover:text-white hover:border-white/20 transition-all"
              >
                <FiInstagram className="text-purple-400 text-base" />
                <span>Follow us</span>
              </a>
            </div>

            {/* Software Badge Pills */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs text-text-muted">
              <span className="text-[11px] uppercase font-bold text-purple-400 tracking-wider">Compatible with:</span>
              {['After Effects', 'Premiere Pro', 'DaVinci Resolve', 'CapCut'].map((tag, idx) => (
                <span key={idx} className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Smartphone Mockup Composition (Inspired by Reference) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative flex justify-center"
          >
            {/* Glowing Aura behind phone */}
            <div className="absolute inset-0 scale-90 rounded-full bg-gradient-to-tr from-purple-600/40 via-violet-600/30 to-indigo-600/20 blur-[100px] pointer-events-none" />

            {/* Smartphone Device Frame */}
            <div className="relative w-[320px] sm:w-[360px] rounded-[48px] border-[6px] border-purple-500/25 bg-[#0b0616] p-4 shadow-2xl shadow-purple-950/90 backdrop-blur-2xl">
              {/* Phone Speaker Notch */}
              <div className="mx-auto mb-4 h-4 w-28 rounded-full bg-black/80 flex items-center justify-center">
                <div className="h-1.5 w-10 rounded-full bg-white/10" />
              </div>

              {/* Instagram Creator Profile Header */}
              <div className="space-y-4 px-2">
                <div className="text-center border-b border-white/10 pb-3">
                  <p className="text-xs font-extrabold text-white tracking-wide">icon._editz</p>
                </div>

                {/* Profile Stats Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="relative h-16 w-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 p-0.5 shadow-lg shadow-purple-900/60 flex-shrink-0">
                    <img src="/assets/logos/icon-editz.jpg" alt="Icon Editz Profile" className="h-full w-full rounded-full object-cover" />
                    <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 border-2 border-[#0b0616] text-[8px] text-white">
                      ✓
                    </span>
                  </div>

                  <div className="flex flex-1 justify-around text-center">
                    <div>
                      <p className="text-base font-black text-white">120+</p>
                      <p className="text-[10px] font-medium text-text-muted">Projects</p>
                    </div>
                    <div>
                      <p className="text-base font-black text-white">5.3k</p>
                      <p className="text-[10px] font-medium text-text-muted">Followers</p>
                    </div>
                    <div>
                      <p className="text-base font-black text-white">50+</p>
                      <p className="text-[10px] font-medium text-text-muted">Assets</p>
                    </div>
                  </div>
                </div>

                {/* Profile Bio */}
                <div className="space-y-1 text-xs">
                  <h3 className="font-extrabold text-white flex items-center gap-1">
                    <span>Icon Editz</span>
                    <FiCheckCircle className="text-purple-400 text-xs" />
                  </h3>
                  <p className="text-[11px] text-text-muted leading-tight">
                    Video Editing | Motion Graphics | Branding | Digital Assets
                  </p>
                  <p className="text-[10px] font-semibold text-purple-400 hover:underline">
                    instagram.com/icon._editz
                  </p>
                </div>

                {/* Action Follow Button */}
                <a
                  href="https://www.instagram.com/icon._editz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 font-extrabold text-xs text-white shadow-lg shadow-purple-900/50 hover:brightness-110 active:scale-95 transition-all"
                >
                  Follow Us
                </a>

                {/* 3 Preview Reel Cards Grid */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-purple-950/60 border border-purple-500/20 p-2 flex flex-col justify-between group">
                    <span className="rounded bg-black/60 px-1 py-0.5 text-[8px] font-bold text-white uppercase self-start">REEL</span>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-extrabold text-white leading-tight">Cinematic Edit</p>
                      <p className="text-[7px] text-purple-300">Preset Reel</p>
                    </div>
                  </div>

                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-br from-purple-900/80 to-violet-950/80 border border-purple-500/20 p-2 flex flex-col justify-between group">
                    <span className="rounded bg-purple-600 px-1 py-0.5 text-[8px] font-bold text-white uppercase self-start">POST</span>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-extrabold text-white leading-tight">Behind Scenes</p>
                      <p className="text-[7px] text-purple-300">Workflow</p>
                    </div>
                  </div>

                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-indigo-950/60 border border-purple-500/20 p-2 flex flex-col justify-between group">
                    <span className="rounded bg-black/60 px-1 py-0.5 text-[8px] font-bold text-white uppercase self-start">VIDEO</span>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-extrabold text-white leading-tight">3D Motion</p>
                      <p className="text-[7px] text-purple-300">Graphics</p>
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
