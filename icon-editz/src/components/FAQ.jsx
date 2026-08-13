import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { FiChevronDown } from 'react-icons/fi'
import { fadeInUp, staggerContainer } from '../utils/animations'

const faqs = [
  {
    question: 'How do I send footage for editing?',
    answer: 'Share your clips through Google Drive, Dropbox, or any downloadable link with notes about music, style, text, and export format.',
  },
  {
    question: 'Can you edit reels and full videos?',
    answer: 'Yes. Short-form reels, WhatsApp status videos, birthday edits, wedding highlights, lyric videos, and YouTube-ready edits are supported.',
  },
  {
    question: 'How fast is delivery?',
    answer: 'Small reels can usually be delivered quickly, while wedding films and 3D lyric videos need more time depending on length and complexity.',
  },
  {
    question: 'Do store products update instantly?',
    answer: 'Yes. Products created, edited, published, or unpublished in admin are saved locally and reflected in the store immediately.',
  },
]

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="relative py-20 md:py-28 bg-[#070509]">
      <div className="container-custom">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8B4DFF]">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-1">
              Need Help?
            </h2>
            <div className="w-16 h-1 bg-[#8B4DFF] mt-4 rounded-full" />
          </motion.div>

          <motion.div variants={fadeInUp} className="mx-auto max-w-3xl space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index
              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border border-[#292033] transition-colors shadow-sm ${
                    isOpen ? 'bg-[#171021]' : 'bg-[#110D18]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold text-[#FFFFFF] text-sm sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <FiChevronDown
                      className={`shrink-0 text-lg transition-transform text-[#8B4DFF] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#B8B2C2] leading-relaxed border-t border-[#292033]/50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
