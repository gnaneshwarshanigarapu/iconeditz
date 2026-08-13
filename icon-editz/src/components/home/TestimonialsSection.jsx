import React, { memo } from 'react'
import { motion } from 'framer-motion'
import SectionShell from './SectionShell'

const TestimonialsSection = memo(function TestimonialsSection({ visibleTestimonials, content = {} }) {
  if (!visibleTestimonials || visibleTestimonials.length === 0) return null

  return (
    <SectionShell
      id="testimonials"
      eyebrow={content.eyebrow || 'Testimonials'}
      title={content.heading || 'Trusted by creators and clients who value quality'}
      description={content.description || 'A calm, elegant proof section that stays lightweight and quick to browse.'}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {visibleTestimonials.map((item, index) => (
          <motion.div
            key={item.id || item.name}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="rounded-2xl border border-[#242D28] bg-[#101613] p-7 transition-colors hover:border-[#8B4DFF]/40"
          >
            <div className="mb-4 flex gap-1 text-[#8B4DFF]">
              {Array.from({ length: item.rating || 5 }).map((_, starIndex) => (
                <span key={starIndex}>★</span>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-[#A6ADA8]">“{item.review}”</p>
            <div className="mt-6 pt-4 border-t border-[#242D28]">
              <p className="font-semibold text-[#F5F5F7] text-sm">{item.name}</p>
              <p className="mt-0.5 text-xs text-[#707873]">{item.company}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  )
})

export default TestimonialsSection
