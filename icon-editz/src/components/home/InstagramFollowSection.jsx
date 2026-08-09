import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { FiInstagram, FiSend } from 'react-icons/fi'
import { useSiteContent } from '../../hooks/useSiteContent'
import { useCmsPage } from '../../services/cms'

const InstagramFollowSection = memo(function InstagramFollowSection() {
  const { content } = useSiteContent()
  const hero = content.hero || {}
  const site = content.site || {}

  const { content: homeCms } = useCmsPage('Homepage')
  const cmsData = homeCms['Instagram Community'] || {}

  const eyebrow = cmsData.eyebrow || 'JOIN THE COMMUNITY'
  const title = cmsData.title || cmsData.heading || 'Follow Icon Editz on Instagram'
  const description = cmsData.description || 'Follow us for editing tips, creative workflows, preset drops, tutorials, and behind-the-scenes content.'
  const profileHandle = cmsData.profileHandle || hero.profileHandle || 'icon._editz'
  const profileCategory = cmsData.profileCategory || hero.profileCategory || 'Video Editor & Creative Studio'
  const profileBio = cmsData.profileBio || hero.profileBio || '🎬 Professional Video Editing | Motion Graphics\n✨ Presets & Creative Digital Assets\n🎨 After Effects | Premiere Pro | DaVinci'
  const postsCount = cmsData.postsCount || hero.postsCount || '120+'
  const followersCount = cmsData.followersCount || hero.followersCount || '5,325'
  const followingCount = cmsData.followingCount || hero.followingCount || '50+'
  const instagramUrl = cmsData.primaryUrl || cmsData.instagramUrl || site.instagram || 'https://instagram.com/icon._editz'
  const telegramUrl = cmsData.secondaryUrl || cmsData.telegramUrl || hero.telegramUrl || 'https://t.me/icon_editz1'

  return (
    <section id="instagram-follow" className="relative py-24 overflow-hidden bg-[#050308]">
      {/* Background Soft Purple Aura */}
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 -z-10 h-[450px] w-[600px] rounded-full bg-purple-900/20 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Heading, Subtitle & Action Buttons */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-8 text-left"
          >
            <div className="space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">
                {eyebrow}
              </span>
              <h2 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.1]">
                {title}
              </h2>
            </div>

            <p className="text-base sm:text-lg text-white/70 max-w-xl leading-relaxed font-normal">
              {description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#7c3aed] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/50 hover:bg-[#6d28d9] active:scale-95 transition-all"
              >
                <FiInstagram className="text-base" />
                <span>Follow on Instagram</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
                  →
                </span>
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-all"
              >
                <FiSend className="text-base text-purple-300" />
                <span>Join Telegram</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Smartphone Mockup Matching Reference Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            {/* Backlight Glow Behind Phone */}
            <div className="absolute inset-0 scale-90 rounded-full bg-purple-600/30 blur-[110px] pointer-events-none" />

            {/* Smartphone Device Frame */}
            <div className="relative w-[320px] sm:w-[350px] rounded-[48px] border-[5px] border-[#251b3a] bg-[#0c0618] p-4 shadow-2xl shadow-purple-950/90 backdrop-blur-2xl">
              {/* Notch Bar */}
              <div className="mx-auto mb-4 h-4 w-28 rounded-full bg-black/90 flex items-center justify-center">
                <div className="h-1.5 w-10 rounded-full bg-white/10" />
              </div>

              {/* Account Handle Header */}
              <div className="text-center border-b border-white/10 pb-3">
                <p className="text-xs font-bold text-white tracking-wide">{profileHandle}</p>
              </div>

              {/* Profile Info */}
              <div className="space-y-4 px-2 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-purple-500/40 p-0.5 shrink-0">
                    <img src="/assets/logos/icon-editz.jpg" alt="Icon Editz Profile" className="h-full w-full rounded-full object-cover" />
                  </div>

                  <div className="flex flex-1 justify-around text-center">
                    <div>
                      <p className="text-sm font-extrabold text-white">{followersCount}</p>
                      <p className="text-[10px] text-white/50">followers</p>
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-white">{followingCount}</p>
                      <p className="text-[10px] text-white/50">following</p>
                    </div>
                  </div>
                </div>

                {/* Name & Bio */}
                <div className="space-y-1 text-xs text-white/80">
                  <h3 className="font-bold text-white text-sm">Icon Editz</h3>
                  <p className="text-[11px] leading-tight text-white/60">
                    {profileCategory}<br />
                    Professional Video Editing & Presets
                  </p>
                  <p className="text-[10px] text-purple-400 font-medium pt-0.5">
                    instagram.com/{profileHandle}
                  </p>
                </div>

                {/* Follow Button */}
                <a
                  href={instagramUrl}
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
    </section>
  )
})

export default InstagramFollowSection
