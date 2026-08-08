import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCmsSingleton } from '../services/cms'

export default function CmsCta() {
  const content = useCmsSingleton('cta', {
    title: 'Ready to Elevate Your Visual Content?',
    description: 'Let’s collaborate on your next video, motion graphics package, or brand campaign.',
    primaryButtonText: 'View Store',
    primaryButtonLink: '/store',
    secondaryButtonText: 'Hire Us',
    secondaryButtonLink: '/hire',
    visible: true,
  })

  const heading = content.heading || content.title
  const subheading = content.subheading || content.description
  const primaryButton = content.primaryButton || content.primaryButtonText
  const primaryButtonUrl = content.primaryButtonUrl || content.primaryButtonLink
  const secondaryButton = content.secondaryButton || content.secondaryButtonText
  const secondaryButtonUrl = content.secondaryButtonUrl || content.secondaryButtonLink

  if (content.visible === false || !heading) return null

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:pb-24">
      <div
        className="overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-violet-900/30 via-[#0d0722]/90 to-fuchsia-900/20 p-8 shadow-[0_20px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-12"
        style={{ backgroundImage: `${content.backgroundImage ? `url(${content.backgroundImage}), ` : ''}${content.backgroundGradient || ''}` }}
      >
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">{heading}</h2>
          {subheading && <p className="mt-4 text-lg leading-8 text-text-muted">{subheading}</p>}
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          {primaryButton && primaryButtonUrl && (
            <Link to={primaryButtonUrl} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-light px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity">
              {primaryButton} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {secondaryButton && secondaryButtonUrl && (
            <Link to={secondaryButtonUrl} className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              {secondaryButton}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
