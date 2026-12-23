import React, { memo } from 'react'
import { motion } from 'framer-motion'
import SectionShell from './SectionShell'

const TestimonialsSection = memo(function TestimonialsSection({ visibleTestimonials, content = {} }) {
  if (!visibleTestimonials || visibleTestimonials.length === 0) return null

  return (
    <section id="testimonials" className="relative w-full bg-[#F5F6F0] py-20 text-[#171717] border-y border-[#E5E7DF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="inline-flex rounded-full bg-[#252F13] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#C5F542]">
            {content.eyebrow || 'Testimonials'}
          </p>
          <h2 className="mt-4 text-3xl font-bold text-[#171717] sm:text-4xl">
            {content.heading || 'Trusted by creators and clients who value quality'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#666B61]">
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
              className="rounded-2xl border border-[#E5E7DF] bg-[#FFFFFF] p-7 shadow-sm transition-all hover:border-[#A9D92E]"
            >
              <div className="mb-4 flex gap-1 text-[#A9D92E]">
                {Array.from({ length: item.rating || 5 }).map((_, starIndex) => (
                  <span key={starIndex}>★</span>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-[#171717]">“{item.review}”</p>
              <div className="mt-6 pt-4 border-t border-[#E5E7DF]">
                <p className="font-semibold text-[#171717] text-sm">{item.name}</p>
                <p className="mt-0.5 text-xs text-[#666B61]">{item.company}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
})

export default TestimonialsSection
