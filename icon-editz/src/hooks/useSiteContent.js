import { useMemo } from 'react'
import { useCmsPage } from '../services/cms'

export const useSiteContent = () => {
  const { content: sections, loading, isError, error } = useCmsPage('home')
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
      hero: sections.hero || {},
      showreel: sections.showreel || {},
      services: sections.services || {},
      projects: sections.projects || {},
      tools: sections.tools || {},
      testimonials: sections.testimonials || {},
      faq: sections.faq || {},
      cta: sections.cta || {},
      instagram: sections.instagram || {},
      site: sections.site || {},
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

  const isHydrated = !loading && !servicesLoading

  return {
    content,
    isHydrated,
    isLoading: loading || servicesLoading,
    isError,
    error,
  }
}
