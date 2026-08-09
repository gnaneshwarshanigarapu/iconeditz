import React, { lazy, Suspense } from 'react'
import { useSiteContent } from '../hooks/useSiteContent'
import Hero from './Hero'

// Lazy Load Heavy Below-The-Fold Components
const ShowreelSection = lazy(() => import('./home/ShowreelSection'))
const FeaturedServicesSection = lazy(() => import('./home/FeaturedServicesSection'))
const FeaturedProjectsSection = lazy(() => import('./home/FeaturedProjectsSection'))
const InstagramFollowSection = lazy(() => import('./home/InstagramFollowSection'))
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

      {/* CANONICAL EDITABLE HERO SECTION */}
      <Hero />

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
        <InstagramFollowSection />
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
