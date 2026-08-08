import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { Send, Sparkles } from 'lucide-react'
import SectionShell from './SectionShell'
import { useSiteContent } from '../../hooks/useSiteContent'
import { useCmsPage } from '../../services/cms'

const InstagramIcon = ({ className = "h-5 w-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
)

const InstagramFollowSection = memo(function InstagramFollowSection() {
  const { content } = useSiteContent()
  const hero = content.hero || {}
  const site = content.site || {}

  // Fetch live CMS data for 'Instagram Community' section
  const { content: homeCms } = useCmsPage('Homepage')
  const cmsData = homeCms['Instagram Community'] || {}

  const eyebrow = cmsData.eyebrow || 'INSTAGRAM COMMUNITY'
  const title = cmsData.title || cmsData.heading || 'Follow @icon._editz on Instagram'
  const description = cmsData.description || 'Join our creative community to get daily video editing tips, preset giveaways, behind-the-scenes workflow breakdowns, and motion graphics tutorials.'
  const profileHandle = cmsData.profileHandle || hero.profileHandle || 'icon._editz'
  const profileCategory = cmsData.profileCategory || hero.profileCategory || 'Video Editor & Motion Designer'
  const profileBio = cmsData.profileBio || hero.profileBio || '🎬 Beginner To Pro | Import To Export\n✨ Transforming ideas into visuals\n🎨 Motion Graphics | VFX | Color Grading'
  const postsCount = cmsData.postsCount || hero.postsCount || '46'
  const followersCount = cmsData.followersCount || hero.followersCount || '1,222'
  const followingCount = cmsData.followingCount || hero.followingCount || '47'
  const instagramUrl = cmsData.primaryUrl || cmsData.instagramUrl || site.instagram || 'https://instagram.com/icon._editz'
  const telegramUrl = cmsData.secondaryUrl || cmsData.telegramUrl || hero.telegramUrl || 'https://t.me/icon_editz1'

  return (
    <SectionShell
      id="instagram-follow"
      eyebrow={eyebrow}
      title={title}
      description={description}
    >
      <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-violet-500/30 bg-gradient-to-br from-violet-900/20 via-[#0a0518]/90 to-fuchsia-900/10 p-6 sm:p-10 shadow-[0_30px_90px_rgba(139,92,246,0.3)] backdrop-blur-2xl">
        <div className="grid gap-8 md:grid-cols-[1fr_auto]">
          {/* Left Column: Stats & Profile Info */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-violet-400 p-0.5 shadow-lg shadow-violet-500/30 shrink-0">
                <img
                  src={cmsData.imageUrl || "/assets/logos/icon-editz.jpg"}
                  alt={profileHandle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white flex items-center gap-2">
                  <span>{profileHandle}</span>
                  <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300 border border-violet-500/30 uppercase">
                    Verified Creator
                  </span>
                </h3>
                <p className="text-xs text-text-muted font-medium mt-0.5">{profileCategory}</p>
              </div>
            </div>

            {/* Bio Text */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-white/90 whitespace-pre-line">
              {profileBio}
            </div>

            {/* Follow Stats */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-lg font-black text-white">{postsCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-text-muted">Posts</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-lg font-black text-emerald-400">{followersCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-text-muted">Followers</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-lg font-black text-white">{followingCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-text-muted">Following</p>
              </div>
            </div>
          </div>

          {/* Right Column: CTA Buttons */}
          <div className="flex flex-col justify-center gap-3 md:w-56">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-violet-500/40 hover:scale-[1.03] transition-all"
            >
              <InstagramIcon className="h-5 w-5" />
              <span>{cmsData.primaryLabel || "Follow on Instagram"}</span>
            </a>

            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-all"
            >
              <Send className="h-4 w-4 text-sky-400" />
              <span>{cmsData.secondaryLabel || "Join Telegram Channel"}</span>
            </a>
          </div>
        </div>
      </div>
    </SectionShell>
  )
})

export default InstagramFollowSection
