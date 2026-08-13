import React from 'react'
import { motion } from 'framer-motion'
import { FiPlay } from 'react-icons/fi'
import { fadeInUp, staggerContainer } from '../utils/animations'
import { useSiteContent } from '../hooks/useSiteContent'

export default function Showreel() {
  const { content } = useSiteContent()
  const showreel = content.showreel || {}
  return (
    <section id="showreel" className="relative py-20 md:py-28 bg-transparent">
      <div className="container-custom">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8B4DFF]">
              SHOWREEL
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-1">
              Visual Highlights
            </h2>
            <div className="w-16 h-1 bg-[#8B4DFF] mt-4 rounded-full" />
          </motion.div>

          <motion.div variants={fadeInUp} className="grid grid-cols-1 lg:grid-cols-[1.7fr_1fr] gap-8 items-stretch">
            {/* Video Container (Matches Rules: #110D18, border #292033) */}
            <div className="overflow-hidden rounded-2xl border border-[#292033] bg-[#110D18] shadow-xl">
              <div className="relative aspect-video bg-[#110D18]">
                <video
                  src={showreel?.videoUrl || "https://airzrnsiuzbdugmmcmts.supabase.co/storage/v1/object/public/uploads/videos/1786031466505-37054005-3d-lyrics-video-1.mp4"}
                  className="h-full w-full object-cover"
                  controls
                  playsInline
                  poster={showreel?.thumbnail || "/assets/images/og-icon-editz.png"}
                />
              </div>
            </div>

            {/* Info Card (Matches Rules: #110D18, border #292033, play icon #8B4DFF) */}
            <div className="rounded-2xl border border-[#292033] bg-[#110D18] p-6 md:p-8 flex flex-col justify-center shadow-xl">
              <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#8B4DFF] hover:bg-[#A66BFF] text-white shadow-md transition-colors">
                <FiPlay className="text-xl ml-0.5" />
              </div>
              <h3 className="text-2xl font-bold text-[#FFFFFF] mb-3">Fast cuts, lyric timing, clean delivery.</h3>
              <p className="text-[#B8B2C2] text-sm leading-relaxed">
                A compact reel of motion graphics, birthday edits, wedding moments, status videos, and 3D lyric work built for creators who need polished video fast.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
