import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { Play, ArrowRight } from 'lucide-react'
import SectionShell from './SectionShell'
import CmsVideo from '../common/CmsVideo'

const cardMotion = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const ShowreelSection = memo(function ShowreelSection({ showreel }) {
  if (!showreel) return null

  const vs = showreel.videoSettings || {}

  return (
    <SectionShell
      id="showreel"
      eyebrow={showreel.eyebrow || 'SHOWREEL'}
      title={showreel.heading || showreel.title || 'A cinematic preview of the full experience'}
      description={showreel.sectionDescription || showreel.description || 'A focused preview that opens into a richer story when you choose to explore more.'}
    >
      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <motion.div
          variants={cardMotion}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-2xl border border-[#292033] bg-[#110D18] shadow-xl"
        >
          <CmsVideo
            videoUrl={showreel.videoUrl}
            thumbnailUrl={showreel.thumbnail || showreel.poster}
            aspectRatio={showreel.aspectRatio || '16:9'}
            fitMode={showreel.fitMode || 'contain'}
            autoplay={Boolean(vs.autoplay ?? showreel.autoplay ?? false)}
            muted={Boolean(vs.muted ?? showreel.muted ?? true)}
            loop={Boolean(vs.loop ?? showreel.loop ?? false)}
            showControls={Boolean(vs.controls ?? showreel.showControls ?? true)}
            playsInline
            title={showreel.title}
          />
        </motion.div>
        <motion.div
          variants={cardMotion}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-[#292033] bg-[#110D18] p-8 flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex rounded-xl border border-[#8B4DFF]/30 bg-[#8B4DFF]/10 p-3 text-[#8B4DFF]">
              <Play className="h-5 w-5 fill-[#8B4DFF]" />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-[#FFFFFF]">{showreel.title || showreel.heading || 'Showreel 2026'}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#777080]">{showreel.description || showreel.sectionDescription}</p>
          </div>
          <a
            href={showreel.buttonUrl || '/projects'}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#292033] bg-transparent px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#171021] hover:border-[#8B4DFF] self-start"
          >
            {showreel.buttonText || 'View Projects'} <ArrowRight className="h-4 w-4 text-[#8B4DFF]" />
          </a>
        </motion.div>
      </div>
    </SectionShell>
  )
})

export default ShowreelSection
