import React from 'react'
import { motion } from 'framer-motion'
import { FiStar } from 'react-icons/fi'
import { fadeInUp, staggerContainer } from '../utils/animations'

const testimonials = [
  {
    name: 'Sai Kumar',
    role: 'Music Creator',
    quote: 'The lyric video matched the beat perfectly and looked premium on YouTube. Delivery was quick and clean.',
  },
  {
    name: 'Harika & Arun',
    role: 'Wedding Client',
    quote: 'Our pre-wedding edit felt cinematic without losing the real emotions. The pacing and color were beautiful.',
  },
  {
    name: 'Rohit Edits',
    role: 'Reels Creator',
    quote: 'The fast beat status edits are sharp, trendy, and ready to post. Great attention to timing.',
  },
]

export default function Testimonials() {
  return (
    <section id="testimonials" className="relative py-20 md:py-28 bg-transparent">
      <div className="container-custom">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8B4DFF]">
              TESTIMONIALS
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-1">
              Client Feedback
            </h2>
            <div className="w-16 h-1 bg-[#8B4DFF] mt-4 rounded-full" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item) => (
              <motion.figure
                key={item.name}
                variants={fadeInUp}
                className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 sm:p-8 shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Stars (Matches Rules: #8B4DFF) */}
                  <div className="mb-4 flex gap-1 text-[#8B4DFF]">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <FiStar key={index} className="fill-current text-sm" />
                    ))}
                  </div>

                  {/* Quote (Matches Rules: #B8B2C2) */}
                  <blockquote className="text-[#B8B2C2] text-sm leading-relaxed mb-6 font-normal">
                    &quot;{item.quote}&quot;
                  </blockquote>
                </div>

                {/* Name (#FFFFFF) & Role (#777080) */}
                <figcaption className="border-t border-[#292033] pt-4">
                  <p className="font-bold text-[#FFFFFF] text-sm">{item.name}</p>
                  <p className="text-xs text-[#777080] mt-0.5">{item.role}</p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
