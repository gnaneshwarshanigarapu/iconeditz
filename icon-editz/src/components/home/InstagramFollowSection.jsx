import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { FiInstagram, FiSend } from 'react-icons/fi'

const FALLBACK_CARDS = [
  { type: 'REEL', title: 'EDIT REEL', description: 'Cinematic editing reel', isVisible: true, sortOrder: 1 },
  { type: 'POST', title: 'BTS', description: 'Behind the scenes', isVisible: true, sortOrder: 2 },
  { type: 'VIDEO', title: 'DRONE', description: 'Drone shot preview', isVisible: true, sortOrder: 3 },
]

const InstagramFollowSection = memo(function InstagramFollowSection({ content: cmsData = {}, site = {}, hero = {} }) {
  const eyebrow = cmsData.eyebrow || 'JOIN THE COMMUNITY'
  const title = cmsData.title || cmsData.heading || 'Follow Icon Editz on Instagram'
  const description = cmsData.description || 'Follow us for editing tips, creative workflows, preset drops, tutorials, and behind-the-scenes content.'
  const instagramButton = cmsData.instagramButton || {}
  const telegramButton = cmsData.telegramButton || {}
  const profile = cmsData.profile || {}
  const profileHandle = profile.username || cmsData.profileHandle || hero.profileHandle || 'icon._editz'
  const profileImage = profile.profileImage || cmsData.profileImage || '/assets/logos/icon-editz.jpg'
  const profileName = profile.displayName || cmsData.profileName || 'Icon Editz'
  const profileBio = profile.bio || cmsData.profileCategory || hero.profileCategory || 'Video Editor & Creative Studio'
  const secondaryBio = profile.secondaryBio || cmsData.secondaryBio || 'Professional Video Editing & Presets'
  const followersCount = profile.followers || cmsData.followersCount || hero.followersCount || '5,325'
  const followingCount = profile.following || cmsData.followingCount || hero.followingCount || '50+'
  const instagramUrl = instagramButton.url || cmsData.primaryUrl || cmsData.instagramUrl || profile.url || site.instagram || 'https://instagram.com/icon._editz'
  const telegramUrl = telegramButton.url || cmsData.secondaryUrl || cmsData.telegramUrl || hero.telegramUrl || 'https://t.me/icon_editz1'
  const followButtonText = profile.buttonText || cmsData.followButtonText || 'Follow'
  const followButtonUrl = profile.buttonUrl || cmsData.followButtonUrl || profile.url || instagramUrl
  const profileUrl = profile.url || cmsData.profileUrl || instagramUrl
  const profileUrlLabel = profileUrl.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') || `instagram.com/${profileHandle}`
  const visibleCards = (Array.isArray(cmsData.cards) ? cmsData.cards : FALLBACK_CARDS)
    .filter((card) => card && card.isVisible !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))

  if (cmsData.visible === false) return null

  return (
    <section id="instagram-follow" className="relative py-24 overflow-hidden bg-[#050308]">
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 -z-10 h-[450px] w-[600px] rounded-full bg-purple-900/20 blur-[140px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: 'easeOut' }} className="lg:col-span-7 space-y-8 text-left">
            <div className="space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">{eyebrow}</span>
              <h2 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.1]">{title}</h2>
            </div>
            <p className="text-base sm:text-lg text-white/70 max-w-xl leading-relaxed font-normal">{description}</p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full bg-[#7c3aed] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/50 hover:bg-[#6d28d9] active:scale-95 transition-all">
                <FiInstagram className="text-base" /><span>{instagramButton.text || cmsData.primaryLabel || 'Follow on Instagram'}</span><span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
              </a>
              <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-all">
                <FiSend className="text-base text-purple-300" /><span>{telegramButton.text || cmsData.secondaryLabel || 'Join Telegram'}</span>
              </a>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.15 }} className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <div className="absolute inset-0 scale-90 rounded-full bg-purple-600/30 blur-[110px] pointer-events-none" />
            <div className="relative w-[320px] sm:w-[350px] rounded-[48px] border-[5px] border-[#251b3a] bg-[#0c0618] p-4 shadow-2xl shadow-purple-950/90 backdrop-blur-2xl">
              <div className="mx-auto mb-4 h-4 w-28 rounded-full bg-black/90 flex items-center justify-center"><div className="h-1.5 w-10 rounded-full bg-white/10" /></div>
              <div className="text-center border-b border-white/10 pb-3"><p className="text-xs font-bold text-white tracking-wide">{profileHandle}</p></div>
              <div className="space-y-4 px-2 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-purple-500/40 p-0.5 shrink-0"><img src={profileImage} alt={`${profileName} profile`} onError={(event) => { event.currentTarget.src = '/assets/logos/icon-editz.jpg' }} className="h-full w-full rounded-full object-cover" /></div>
                  <div className="flex flex-1 justify-around text-center">
                    <div><p className="text-sm font-extrabold text-white">{followersCount}</p><p className="text-[10px] text-white/50">followers</p></div>
                    <div><p className="text-sm font-extrabold text-white">{followingCount}</p><p className="text-[10px] text-white/50">following</p></div>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-white/80">
                  <h3 className="font-bold text-white text-sm">{profileName}</h3>
                  <p className="text-[11px] leading-tight text-white/60">{profileBio}<br />{secondaryBio}</p>
                  <p className="text-[10px] text-purple-400 font-medium pt-0.5">{profileUrlLabel}</p>
                </div>
                <a href={followButtonUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center py-2.5 rounded-2xl bg-[#7c3aed] text-xs font-bold text-white shadow-md shadow-purple-900/50 hover:bg-[#6d28d9] transition-colors">{followButtonText}</a>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {visibleCards.map((card, index) => {
                    const cardClass = index % 3 === 1 ? 'from-fuchsia-900/60 to-purple-950/90' : index % 3 === 2 ? 'from-indigo-900/60 to-purple-950/90' : 'from-purple-900/60 to-purple-950/90'
                    const className = `relative aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-b ${cardClass} border border-purple-500/20 p-2 flex flex-col justify-between`
                    const body = <>
                      {(card.image || card.videoUrl) && <div className="absolute inset-0">{card.videoUrl ? <video src={card.videoUrl} poster={card.image} muted loop playsInline autoPlay className="h-full w-full object-cover opacity-55" /> : <img src={card.image} alt="" className="h-full w-full object-cover opacity-55" />}<div className="absolute inset-0 bg-gradient-to-t from-[#160722]/90 via-[#160722]/30 to-transparent" /></div>}
                      <span className="relative rounded bg-black/60 px-1 py-0.5 text-[7px] font-bold text-white uppercase self-start">{card.type || 'POST'}</span>
                      <div className="relative"><p className="text-[9px] font-bold text-white uppercase">{card.title || 'Untitled'}</p><p className="text-[7px] text-white/60 line-clamp-1">{card.description || ''}</p></div>
                    </>
                    return card.link ? <a key={`${card.title || 'card'}-${index}`} href={card.link} target="_blank" rel="noopener noreferrer" className={className}>{body}</a> : <div key={`${card.title || 'card'}-${index}`} className={className}>{body}</div>
                  })}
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
