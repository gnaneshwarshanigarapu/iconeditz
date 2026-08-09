import { useMemo } from 'react'
import { useCmsPage } from '../services/cms'

const DEFAULT_HERO = {
  heading: 'CRAFTING HIGH-IMPACT VIDEO EDITS & MOTION GRAPHICS',
  subtitle: 'We turn raw footage into cinematic storytelling.',
  description: 'Specializing in Instagram Reels, Wedding Highlights, 3D Lyric Videos, and YouTube Motion Graphics.',
  badges: ['After Effects', 'Premiere Pro', 'Cinema 4D', 'DaVinci Resolve'],
}

const DEFAULT_SHOWREEL = {
  title: 'Showreel 2026',
  description: 'A cinematic preview of the full experience.',
  videoUrl: 'https://airzrnsiuzbdugmmcmts.supabase.co/storage/v1/object/public/uploads/videos/1786031466505-37054005-3d-lyrics-video-1.mp4',
  buttonText: 'View Projects',
}

export const useSiteContent = () => {
  const { content: sections, loading } = useCmsPage('home')
  const { content: servicesPage, loading: servicesLoading } = useCmsPage('services')

  const content = useMemo(() => {
    const cmsServicesSection = servicesPage.services || {}
    const cmsPricingSection = servicesPage.pricing || {}
    const cmsFaqSection = servicesPage.faq || {}
    const cmsTestimonialsSection = servicesPage.testimonials || {}
    const cmsHeroSection = servicesPage.hero || {}
    const cmsCtaSection = servicesPage.cta || {}
    const featuredServicesSection = sections.services || servicesPage.services || {}

    return {
      hero: { ...DEFAULT_HERO, ...(sections.hero || {}) },
      showreel: { ...DEFAULT_SHOWREEL, ...(sections.showreel || {}) },
      services: sections.services || {}, projects: sections.projects || {}, tools: sections.tools || {},
      testimonials: sections.testimonials || {}, faq: sections.faq || {}, cta: sections.cta || {}, instagram: sections.instagram || {}, site: sections.site || {},
      servicesPage: {
        ...servicesPage,
        hero: cmsHeroSection,
        cta: cmsCtaSection,
        services: cmsServicesSection?.items || [],
        process: servicesPage.process?.items || [],
        features: servicesPage.features?.items || [],
        industries: servicesPage.industries?.items || [],
        software: servicesPage.tools?.items || servicesPage.software?.items || [],
        packages: cmsPricingSection?.items || [],
        faq: cmsFaqSection?.items || [],
        testimonials: cmsTestimonialsSection?.items || [],
        homeServices: featuredServicesSection,
      },
    }
  }, [sections, servicesPage])

  return { content, isHydrated: !loading && !servicesLoading }
}
