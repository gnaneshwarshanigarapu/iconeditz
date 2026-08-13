import React, { memo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import SectionShell from './SectionShell'

const FaqSection = memo(function FaqSection({ visibleFaq, content = {} }) {
  const [activeFaq, setActiveFaq] = useState(0)

  if (!visibleFaq || visibleFaq.length === 0) return null

  return (
    <SectionShell
      id="faq"
      eyebrow={content.eyebrow || 'FAQ'}
      title={content.heading || 'Answers to the questions most clients ask'}
      description={content.description || 'A simple accordion layout that keeps the page focused and easy to scan.'}
    >
      <div className="mx-auto max-w-3xl space-y-3">
        {visibleFaq.map((item, index) => {
          const isOpen = activeFaq === index
          return (
            <motion.div
              key={item.id || item.question}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3 }}
              className={`overflow-hidden rounded-xl border border-[#242D28] transition-colors ${
                isOpen ? 'bg-[#151C18] border-[#8B4DFF]/50' : 'bg-[#101613] hover:border-[#8B4DFF]/30'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveFaq(isOpen ? -1 : index)}
                className="flex w-full items-center justify-between px-6 py-4 text-left"
              >
                <span className="font-semibold text-[#F5F5F7] text-sm">{item.question}</span>
                <ChevronDown className={`h-4 w-4 text-[#8B4DFF] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden px-6 pb-5 border-t border-[#242D28]/60 pt-3"
                  >
                    <p className="text-xs leading-relaxed text-[#707873]">{item.answer}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </SectionShell>
  )
})

export default FaqSection
