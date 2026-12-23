import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCmsSingleton } from '../services/cms'

export default function CmsCta({ content: pageContent }) {
  const singletonContent = useCmsSingleton('cta', {
    title: 'READY TO CREATE SOMETHING GREAT?',
    description: 'Collaborate with Icon Editz on your next video, motion graphics project, or brand campaign.',
    primaryButtonText: 'Hire Me',
    primaryButtonLink: '/hire',
    secondaryButtonText: 'Explore Store',
    secondaryButtonLink: '/store',
    visible: true,
  })
  const content = { ...singletonContent, ...(pageContent || {}) }

  const heading = content.heading || content.title
  const subheading = content.subheading || content.description
  const primaryButton = content.primaryButton || content.primaryButtonText || 'Hire Me'
  const primaryButtonUrl = content.primaryButtonUrl || content.primaryButtonLink || '/hire'
  const secondaryButton = content.secondaryButton || content.secondaryButtonText || 'Explore Store'
  const secondaryButtonUrl = content.secondaryButtonUrl || content.secondaryButtonLink || '/store'

  if (content.visible === false || !heading) return null

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-[#27312D] bg-gradient-to-r from-[#111A16] via-[#0D1511] to-[#202923] p-8 sm:p-14 shadow-2xl backdrop-blur-2xl">
        <div className="absolute right-0 top-0 -z-10 h-72 w-72 rounded-full bg-[#8B45F7]/15 blur-[100px] pointer-events-none" />
        <div className="max-w-3xl space-y-4">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[#A879FF]">
            {content.eyebrow || 'START YOUR PROJECT'}
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-[#FFFFFF] leading-tight">{heading}</h2>
          {subheading && <p className="text-base sm:text-lg text-[#B3BDB8] leading-relaxed font-medium">{subheading}</p>}
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          {primaryButton && primaryButtonUrl && (
            <Link
              to={primaryButtonUrl}
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B45F7] to-[#6E2EE0] hover:from-[#A879FF] hover:to-[#8B45F7] px-7 py-3.5 text-sm font-extrabold text-[#FFFFFF] shadow-[0_0_22px_rgba(139,69,247,0.20)] hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span>{primaryButton}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {secondaryButton && secondaryButtonUrl && (
            <Link
              to={secondaryButtonUrl}
              className="inline-flex items-center rounded-full border border-[#27312D] bg-[#111A16] px-7 py-3.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#202923] hover:border-[#8B45F7]/45 transition-all"
            >
              {secondaryButton}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
