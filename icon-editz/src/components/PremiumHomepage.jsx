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
  const visibleProjects = (content.projects?.items || []).filter((item) => item.visible).slice(0, 3)
  const visibleTools = (content.tools?.items || []).filter((item) => item.visible)
  const visibleTestimonials = (content.testimonials?.items || []).filter((item) => item.visible)
  const visibleFaq = (content.faq?.items || []).filter((item) => item.visible)

  const homeSections = [
    { id: 'hero', content: content.hero, node: <Hero content={content} /> },
    { id: 'showreel', content: content.showreel, node: <ShowreelSection showreel={content.showreel} /> },
    { id: 'services', content: content.services, node: <FeaturedServicesSection servicesPage={servicesPage} featuredServices={featuredServices} /> },
    { id: 'projects', content: content.projects, node: <FeaturedProjectsSection visibleProjects={visibleProjects} content={content.projects} /> },
    { id: 'instagram', content: content.instagram, node: <InstagramFollowSection content={content.instagram} site={content.site} hero={content.hero} /> },
    { id: 'tools', content: content.tools, node: <ToolsSection visibleTools={visibleTools} content={content.tools} /> },
    { id: 'testimonials', content: content.testimonials, node: <TestimonialsSection visibleTestimonials={visibleTestimonials} content={content.testimonials} /> },
    { id: 'faq', content: content.faq, node: <FaqSection visibleFaq={visibleFaq} content={content.faq} /> },
    { id: 'cta', content: content.cta, node: <CmsCta content={content.cta} /> },
  ].filter((section) => section.content?.visible !== false && section.content?.status !== 'draft')
    .sort((a, b) => (a.content?._meta?.sortOrder ?? 0) - (b.content?._meta?.sortOrder ?? 0))

  return (
    <div className="relative min-h-screen bg-[#09090D] text-[#FFFFFF]">
      {/* Seamless Continuous Midnight Background */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#09090D_0%,#0C0C11_25%,#101015_55%,#0C0C11_85%,#09090D_100%)]" />
      
      {/* Subtle Purple Ambient Highlight near Hero */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_12%,rgba(117,71,248,0.08)_0%,rgba(117,71,248,0.02)_35%,transparent_70%)]" />

      {homeSections.map((section) => (
        <Suspense key={section.id} fallback={<SectionSkeleton />}>
          {section.node}
        </Suspense>
      ))}
    </div>
  )
}
