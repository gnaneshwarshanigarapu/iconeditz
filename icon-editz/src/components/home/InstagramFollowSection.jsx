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
    <section id="instagram-follow" className="relative py-20 overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: 'easeOut' }} className="lg:col-span-7 space-y-6 text-left">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#A879FF]">{eyebrow}</span>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FFFFFF] leading-[1.1]">{title}</h2>
            </div>
            <p className="text-sm sm:text-base text-[#B3BDB8] max-w-xl leading-relaxed font-normal">{description}</p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B45F7] to-[#6E2EE0] hover:from-[#A879FF] hover:to-[#8B45F7] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-glow-purple transition-all duration-200">
                <FiInstagram className="text-base" /><span>{instagramButton.text || cmsData.primaryLabel || 'Follow on Instagram'}</span><span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-xs">→</span>
              </a>
              <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-full border border-[#27312D] bg-transparent hover:bg-[#202923] hover:border-[#8B45F7] px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-all duration-200">
                <FiSend className="text-base text-[#A879FF]" /><span>{telegramButton.text || cmsData.secondaryLabel || 'Join Telegram'}</span>
              </a>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }} className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <div className="relative w-[320px] sm:w-[340px] rounded-[36px] border border-[#27312D] bg-[#111A16] p-4 shadow-xl">
              <div className="mx-auto mb-3 h-3.5 w-24 rounded-full bg-[#080E0C] flex items-center justify-center"><div className="h-1 w-8 rounded-full bg-white/10" /></div>
              <div className="text-center border-b border-[#27312D] pb-3"><p className="text-xs font-bold text-[#FFFFFF] tracking-wide">{profileHandle}</p></div>
              <div className="space-y-4 px-2 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="relative h-14 w-14 rounded-full overflow-hidden border border-[#8B45F7]/45 p-0.5 shrink-0"><img src={profileImage} alt={`${profileName} profile`} onError={(event) => { event.currentTarget.src = '/assets/logos/icon-editz.jpg' }} className="h-full w-full rounded-full object-cover" /></div>
                  <div className="flex flex-1 justify-around text-center">
                    <div><p className="text-sm font-extrabold text-[#FFFFFF]">{followersCount}</p><p className="text-[10px] text-[#73807A]">followers</p></div>
                    <div><p className="text-sm font-extrabold text-[#FFFFFF]">{followingCount}</p><p className="text-[10px] text-[#73807A]">following</p></div>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-[#B3BDB8]">
                  <h3 className="font-bold text-[#FFFFFF] text-sm">{profileName}</h3>
                  <p className="text-[11px] leading-tight text-[#73807A]">{profileBio}<br />{secondaryBio}</p>
                  <p className="text-[10px] text-[#A879FF] font-medium pt-0.5">{profileUrlLabel}</p>
                </div>
                <a href={followButtonUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center py-2.5 rounded-xl bg-[#8B45F7] hover:bg-[#C4A5FF] hover:text-[#080E0C] text-xs font-bold text-[#FFFFFF] transition-colors">{followButtonText}</a>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {visibleCards.map((card, index) => {
                    const className = `relative aspect-[3/4] rounded-lg overflow-hidden bg-[#202923] border border-[#27312D] p-2 flex flex-col justify-between`
                    const body = <>
                      {(card.image || card.videoUrl) && <div className="absolute inset-0">{card.videoUrl ? <video src={card.videoUrl} poster={card.image} muted loop playsInline autoPlay className="h-full w-full object-cover opacity-60" /> : <img src={card.image} alt="" className="h-full w-full object-cover opacity-60" />}<div className="absolute inset-0 bg-gradient-to-t from-[#111A16]/90 via-[#111A16]/30 to-transparent" /></div>}
                      <span className="relative rounded bg-[#080E0C]/80 px-1 py-0.5 text-[7px] font-bold text-[#FFFFFF] uppercase self-start">{card.type || 'POST'}</span>
                      <div className="relative"><p className="text-[9px] font-bold text-[#FFFFFF] uppercase">{card.title || 'Untitled'}</p><p className="text-[7px] text-[#73807A] line-clamp-1">{card.description || ''}</p></div>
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
