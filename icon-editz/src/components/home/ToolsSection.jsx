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
            className="rounded-2xl border border-[#242D28] bg-[#101613] p-6 transition-colors hover:border-[#8B4DFF]/40"
          >
            <div className="inline-flex rounded-xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/10 p-3 text-[#8B4DFF]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#F5F5F7]">{tool.name}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#707873]">{tool.description}</p>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs text-[#A6ADA8]">
                <span>Proficiency</span>
                <span className="font-semibold text-[#8B4DFF]">{tool.percentage || 95}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#242D28]">
                <div
                  className="h-full rounded-full bg-[#8B4DFF]"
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
