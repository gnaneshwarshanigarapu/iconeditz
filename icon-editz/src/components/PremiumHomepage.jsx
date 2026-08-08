import React, { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../hooks/useSiteContent'
import { useReducedMotion } from '../hooks/useReducedMotion'

// Lazy Load Heavy Below-The-Fold Components
const ShowreelSection = lazy(() => import('./home/ShowreelSection'))
const FeaturedServicesSection = lazy(() => import('./home/FeaturedServicesSection'))
const FeaturedProjectsSection = lazy(() => import('./home/FeaturedProjectsSection'))
const ToolsSection = lazy(() => import('./home/ToolsSection'))
const TestimonialsSection = lazy(() => import('./home/TestimonialsSection'))
const FaqSection = lazy(() => import('./home/FaqSection'))
const CmsCta = lazy(() => import('./CmsCta'))

function SectionSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-32 w-full animate-pulse rounded-3xl bg-white/5 border border-white/10" />
    </div>
  )
}

export default function PremiumHomepage() {
  const { content } = useSiteContent()
  const prefersReducedMotion = useReducedMotion()

  const heroBadges = content.hero.badges || []
  const servicesPage = content.servicesPage || {}
  const featuredServices = (servicesPage.services || [])
    .filter((service) => service.visible && service.status !== 'draft' && service.featured)
    .slice(0, 4)
  const visibleProjects = (content.projects.items || []).filter((item) => item.visible).slice(0, 3)
  const visibleTools = (content.tools.items || []).filter((item) => item.visible)
  const visibleTestimonials = (content.testimonials.items || []).filter((item) => item.visible)
  const visibleFaq = (content.faq.items || []).filter((item) => item.visible)

  return (
    <div className="relative bg-transparent">
      {/* Dynamic Background Mesh */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(157,92,255,0.28),transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(179,136,255,0.2),transparent_35%)]" />

      {/* INSTANT RENDER HERO SECTION */}
      <section
        id="hero"
        className="relative mx-auto flex min-h-[90vh] max-w-7xl items-center px-6 pb-20 pt-[120px] lg:px-8 lg:pb-24"
      >
        <div className="absolute inset-0 -z-10 rounded-[2rem] border border-primary/10 bg-gradient-to-br from-white/5 via-black/20 to-primary/10" />
        <div className="grid w-full gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-2xl"
          >
            <p className="text-sm uppercase tracking-[0.36em] text-primary">Premium creative studio</p>
            <h1 className="text-gradient mt-5 text-4xl font-semibold leading-[0.95] sm:text-5xl lg:text-7xl">
              {content.hero.heading}
            </h1>
            <p className="mt-5 text-base font-medium text-primary sm:text-lg">{content.hero.subtitle}</p>
            <p className="mt-6 max-w-xl text-base leading-8 text-text-muted sm:text-lg">
              {content.hero.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.38)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_32px_rgba(168,85,247,0.62)]"
              >
                Explore Projects <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/hire"
                className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-[#150B25]/70 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.03] hover:border-violet-400/60 hover:bg-violet-500/15"
              >
                Hire Me
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {heroBadges.map((badge) => (
                <span key={badge} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-text-muted">
                  {badge}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="relative mx-auto flex w-full justify-center"
          >
            {/* Instagram Profile Smartphone Container */}
            <div className="relative w-full max-w-[340px] overflow-hidden rounded-[2.5rem] border-[4px] border-violet-500/30 bg-[#000000] p-4 shadow-[0_30px_90px_rgba(139,92,246,0.4)] backdrop-blur-2xl text-white">
              {/* Top Speaker Notch */}
              <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-neutral-900 border border-white/10" />

              {/* Instagram Handle Header */}
              <div className="flex items-center justify-between px-1 mb-3">
                <span className="text-xs font-bold font-mono tracking-tight">{content.hero.profileHandle || 'icon._editz'}</span>
                <span className="text-[10px] text-text-muted">•••</span>
              </div>

              {/* Profile Main Header (Avatar + Stats) */}
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-violet-500 p-0.5 shrink-0">
                  <img
                    src="/assets/logos/icon-editz.jpg"
                    alt="icon._editz"
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>

                <div className="flex flex-1 justify-around text-center">
                  <div>
                    <p className="text-xs font-extrabold text-white">{content.hero.postsCount || '46'}</p>
                    <p className="text-[9px] text-text-muted">posts</p>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-white">{content.hero.followersCount || '1,222'}</p>
                    <p className="text-[9px] text-text-muted">followers</p>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-white">{content.hero.followingCount || '47'}</p>
                    <p className="text-[9px] text-text-muted">following</p>
                  </div>
                </div>
              </div>

              {/* Profile Details & Bio */}
              <div className="mt-3 px-1 space-y-1 text-left">
                <h4 className="text-xs font-bold text-white">{content.hero.profileName || 'icon editz'}</h4>
                <p className="text-[10px] text-text-muted font-medium">{content.hero.profileCategory || 'Editor'}</p>
                <div className="text-[10px] leading-snug text-white/90 whitespace-pre-line">
                  {content.hero.profileBio || '🎬 Beginner To Pro | Import To Export\n✨ Transforming ideas into visuals\n🎨 Motion Graphics | VFX | Color Grading'}
                </div>
                <a href={content.hero.telegramUrl || 'https://t.me/icon_editz1'} target="_blank" rel="noopener noreferrer" className="inline-block text-[10px] text-violet-400 font-semibold hover:underline">
                  🔗 t.me/icon_editz1
                </a>
              </div>

              {/* Action Buttons */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={content.site?.instagram || 'https://instagram.com/icon._editz'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-white/10 py-1.5 text-center text-[10px] font-bold text-white hover:bg-white/20 transition-all"
                >
                  Following ∨
                </a>
                <Link
                  to="/hire"
                  className="rounded-xl bg-primary py-1.5 text-center text-[10px] font-bold text-white shadow-md shadow-primary/30 hover:bg-primary-hover transition-all"
                >
                  Message
                </Link>
              </div>

              {/* Grid Reels Post Preview */}
              <div className="mt-4 grid grid-cols-3 gap-1 pt-2 border-t border-white/10">
                <div className="aspect-square bg-gradient-to-br from-amber-500/20 to-black p-1 rounded relative overflow-hidden flex flex-col justify-end">
                  <span className="text-[7px] font-black text-amber-300">Log Footage</span>
                </div>
                <div className="aspect-square bg-gradient-to-br from-emerald-600/30 to-black p-1 rounded relative overflow-hidden flex flex-col justify-center items-center">
                  <span className="text-[7px] font-black text-emerald-400">Proxies</span>
                </div>
                <div className="aspect-square bg-gradient-to-br from-purple-600/30 to-black p-1 rounded relative overflow-hidden flex flex-col justify-end">
                  <span className="text-[7px] font-black text-purple-300">VFX Cut</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* LAZY LOADED BELOW-THE-FOLD SECTIONS WITH SUSPENSE */}
      <Suspense fallback={<SectionSkeleton />}>
        <ShowreelSection showreel={content.showreel} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <FeaturedServicesSection servicesPage={servicesPage} featuredServices={featuredServices} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <FeaturedProjectsSection visibleProjects={visibleProjects} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <ToolsSection visibleTools={visibleTools} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <TestimonialsSection visibleTestimonials={visibleTestimonials} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <FaqSection visibleFaq={visibleFaq} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <CmsCta />
      </Suspense>
    </div>
  )
}
