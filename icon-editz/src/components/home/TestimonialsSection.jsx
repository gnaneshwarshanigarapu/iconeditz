import React, { memo } from 'react'
import { motion } from 'framer-motion'
import SectionShell from './SectionShell'

const TestimonialsSection = memo(function TestimonialsSection({ visibleTestimonials, content = {} }) {
  if (!visibleTestimonials || visibleTestimonials.length === 0) return null

  return (
    <section id="testimonials" className="relative w-full bg-[#101015] py-20 text-[#FFFFFF] border-y border-[#292630]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="inline-flex rounded-full border border-[#292630] bg-[#15141B] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#A879FF]">
            {content.eyebrow || 'Testimonials'}
          </p>
          <h2 className="mt-4 text-3xl font-bold text-[#FFFFFF] sm:text-4xl">
            {content.heading || 'Trusted by creators and clients who value quality'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#AAA6B5]">
            {content.description || 'A calm, editorial proof section that stays lightweight and quick to browse.'}
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {visibleTestimonials.map((item, index) => (
            <motion.div
              key={item.id || item.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05, duration: 0.35 }}
              className="rounded-2xl border border-[#292630] bg-[#15141B] p-7 shadow-sm transition-all hover:border-[#7547F8]/50"
            >
              <div className="mb-4 flex gap-1 text-[#A879FF]">
                {Array.from({ length: item.rating || 5 }).map((_, starIndex) => (
                  <span key={starIndex}>★</span>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-[#AAA6B5]">“{item.review}”</p>
              <div className="mt-6 pt-4 border-t border-[#292630]">
                <p className="font-semibold text-[#FFFFFF] text-sm">{item.name}</p>
                <p className="mt-0.5 text-xs text-[#7C7888]">{item.company}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
})

export default TestimonialsSection
