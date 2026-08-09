import React, { memo } from 'react'
import { Send } from 'lucide-react'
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

  const eyebrow = cmsData.eyebrow || 'JOIN THE COMMUNITY'
  const title = cmsData.title || cmsData.heading || 'Follow Icon Editz on Instagram'
  const description = cmsData.description || 'Follow us for editing tips, creative workflows, preset drops, tutorials, and behind-the-scenes content.'
  const profileHandle = cmsData.profileHandle || hero.profileHandle || 'icon._editz'
  const profileCategory = cmsData.profileCategory || hero.profileCategory || 'Video Editor & Creative Studio'
  const profileBio = cmsData.profileBio || hero.profileBio || '🎬 Professional Video Editing | Motion Graphics\n✨ Presets & Creative Digital Assets\n🎨 After Effects | Premiere Pro | DaVinci'
  const postsCount = cmsData.postsCount || hero.postsCount || '120+'
  const followersCount = cmsData.followersCount || hero.followersCount || '5.3k'
  const followingCount = cmsData.followingCount || hero.followingCount || '50+'
  const instagramUrl = cmsData.primaryUrl || cmsData.instagramUrl || site.instagram || 'https://instagram.com/icon._editz'
  const telegramUrl = cmsData.secondaryUrl || cmsData.telegramUrl || hero.telegramUrl || 'https://t.me/icon_editz1'

  return (
    <SectionShell
      id="instagram-follow"
      eyebrow={eyebrow}
      title={title}
      description={description}
    >
      <div className="mx-auto max-w-6xl rounded-3xl border border-purple-500/25 bg-gradient-to-br from-purple-950/40 via-[#0d0718]/90 to-purple-900/20 p-6 sm:p-10 shadow-2xl shadow-purple-950/80 backdrop-blur-2xl">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px] items-center">
          {/* Left Column: Profile Card & CTA Buttons */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-purple-400 p-0.5 shadow-lg shadow-purple-900/50 shrink-0">
                <img
                  src={cmsData.imageUrl || "/assets/logos/icon-editz.jpg"}
                  alt={profileHandle}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white flex items-center gap-2">
                  <span>{profileHandle}</span>
                  <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30 uppercase">
                    Verified Creator
                  </span>
                </h3>
                <p className="text-xs text-text-muted font-medium mt-0.5">{profileCategory}</p>
              </div>
            </div>

            {/* Bio Text */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-white/90 whitespace-pre-line font-medium">
              {profileBio}
            </div>

            {/* Follow Stats */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-lg font-black text-white">{postsCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-text-muted font-bold">Projects</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-lg font-black text-purple-300">{followersCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-text-muted font-bold">Followers</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-lg font-black text-white">{followingCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-text-muted font-bold">Assets</p>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-purple-900/50 hover:scale-[1.02] active:scale-95 transition-all"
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
                <Send className="h-4 w-4 text-purple-300" />
                <span>{cmsData.secondaryLabel || "Join Community"}</span>
              </a>
            </div>
          </div>

          {/* Right Column: iPhone Mockup */}
          <div className="relative mx-auto w-full max-w-[280px] lg:max-w-[320px] flex justify-center py-4">
            {/* Ambient Backlight Glow */}
            <div className="absolute inset-0 bg-purple-600/30 blur-2xl rounded-[3rem] -z-10" />

            {/* iPhone Device Frame */}
            <div className="relative w-full aspect-[9/19.5] rounded-[48px] border-[4px] border-purple-500/30 bg-[#000000] p-2.5 shadow-2xl shadow-purple-950/90 ring-1 ring-white/20">
              {/* Dynamic Island Notch */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 h-5 w-24 bg-black rounded-full flex items-center justify-between px-2.5 shadow-md">
                <div className="h-2.5 w-2.5 rounded-full bg-[#111] border border-white/10" />
                <div className="h-2 w-2 rounded-full bg-purple-900 border border-purple-500/30" />
              </div>

              {/* Screen Content */}
              <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-[#0a0614] text-white flex flex-col justify-between pt-9 pb-4 px-4 font-sans select-none border border-white/5">
                {/* IG Top Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-xs font-black tracking-tight">{profileHandle}</span>
                  <span className="text-[10px] text-purple-300 font-bold bg-purple-500/20 px-1.5 py-0.5 rounded border border-purple-500/30">PRO</span>
                </div>

                {/* IG Profile Screen Mockup */}
                <div className="flex-1 my-3 flex flex-col justify-center space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-14 rounded-full p-0.5 bg-gradient-to-tr from-purple-500 to-indigo-600 shrink-0">
                      <img
                        src={cmsData.imageUrl || "/assets/logos/icon-editz.jpg"}
                        alt="Profile"
                        className="h-full w-full rounded-full object-cover border-2 border-black"
                      />
                    </div>
                    <div className="flex-1 grid grid-cols-3 text-center gap-1">
                      <div>
                        <p className="text-xs font-bold text-white">{postsCount}</p>
                        <p className="text-[8px] text-white/50 uppercase">Projects</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-purple-300">{followersCount}</p>
                        <p className="text-[8px] text-white/50 uppercase">Fans</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{followingCount}</p>
                        <p className="text-[8px] text-white/50 uppercase">Assets</p>
                      </div>
                    </div>
                  </div>

                  {/* Bio Preview */}
                  <div className="text-[10px] space-y-1 text-white/80 bg-white/[0.04] p-2.5 rounded-xl border border-white/5">
                    <p className="font-semibold text-white">{profileCategory}</p>
                    <p className="text-[9px] leading-tight text-white/70 line-clamp-3">
                      {profileBio}
                    </p>
                  </div>

                  {/* Mock Grid Posts */}
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    <div className="aspect-square rounded-lg bg-gradient-to-br from-purple-900/60 to-violet-950/80 border border-white/10 flex items-center justify-center text-[9px] font-bold text-purple-200">Reel</div>
                    <div className="aspect-square rounded-lg bg-gradient-to-br from-indigo-900/60 to-purple-950/80 border border-white/10 flex items-center justify-center text-[9px] font-bold text-indigo-200">Preset</div>
                    <div className="aspect-square rounded-lg bg-gradient-to-br from-violet-900/60 to-purple-950/80 border border-white/10 flex items-center justify-center text-[9px] font-bold text-violet-200">VFX</div>
                  </div>
                </div>

                {/* IG Action Button */}
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-[11px] font-extrabold text-white text-center shadow-md shadow-purple-900/50 hover:opacity-90 transition-opacity"
                >
                  Follow @{profileHandle}
                </a>

                {/* Home Indicator Bar */}
                <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-24 bg-white/40 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  )
})

export default InstagramFollowSection
