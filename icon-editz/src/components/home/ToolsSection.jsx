import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import SectionShell from './SectionShell'

const ToolsSection = memo(function ToolsSection({ visibleTools, content = {} }) {
  if (!visibleTools || visibleTools.length === 0) return null

  return (
    <SectionShell
      id="tools"
      eyebrow={content.eyebrow || 'Tools & Software'}
      title={content.heading || 'The software stack behind polished work'}
      description={content.description || 'A refined toolkit for editing, motion design, and polished social-first delivery.'}
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {visibleTools.map((tool, index) => (
          <motion.div
            key={tool.id || tool.name}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="rounded-2xl border border-[#303030] bg-[#171717] p-6 transition-colors hover:border-[#C5F542]/50"
          >
            <div className="inline-flex rounded-xl border border-[#C5F542]/30 bg-[#252F13] p-3 text-[#C5F542]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#FFFFFF]">{tool.name}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#858585]">{tool.description}</p>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs text-[#B9B9B9]">
                <span>Proficiency</span>
                <span className="font-semibold text-[#C5F542]">{tool.percentage || 95}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#303030]">
                <div
                  className="h-full rounded-full bg-[#C5F542]"
                  style={{ width: `${tool.percentage || 95}%` }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  )
})

export default ToolsSection
