import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { Play, ArrowRight } from 'lucide-react'
import SectionShell from './SectionShell'
import VideoWithPlaceholder from '../ui/VideoWithPlaceholder'
import { resolveVideoUrl } from '../../utils/media'

const cardMotion = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const ShowreelSection = memo(function ShowreelSection({ showreel }) {
  if (!showreel) return null

  const videoSrc = resolveVideoUrl(showreel.videoUrl)

  return (
    <SectionShell
      id="showreel"
      eyebrow={showreel.eyebrow || 'SHOWREEL'}
      title={showreel.heading || 'A cinematic preview of the full experience'}
      description={showreel.sectionDescription || 'A focused preview that opens into a richer story when you choose to explore more.'}
    >
      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <motion.div
          variants={cardMotion}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-2xl border border-[#292033] bg-[#110D18] shadow-xl"
        >
          <div className="relative aspect-video bg-[#110D18]">
            <VideoWithPlaceholder
              src={videoSrc}
              poster={showreel.thumbnail}
              title={showreel.title}
              className="h-full w-full"
            />
          </div>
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
            <h3 className="mt-5 text-2xl font-bold text-[#FFFFFF]">{showreel.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#777080]">{showreel.description}</p>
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
