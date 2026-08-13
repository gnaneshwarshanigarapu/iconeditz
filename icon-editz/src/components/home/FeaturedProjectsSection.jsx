import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import SectionShell from './SectionShell'
import ImageWithFallback from '../ui/ImageWithFallback'

const FeaturedProjectsSection = memo(function FeaturedProjectsSection({ visibleProjects = [], content = {} }) {
  if (!visibleProjects || visibleProjects.length === 0) return null

  return (
    <SectionShell
      id="projects"
      eyebrow={content.eyebrow || 'FEATURED PORTFOLIO'}
      title={content.heading || 'Cinematic Projects & High-Impact Collaborations'}
      description={content.description || 'Hand-crafted edits, motion graphics, and visual storytelling created for creators, music artists, and brands.'}
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project, index) => (
          <motion.div
            key={project.id || project.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="group overflow-hidden rounded-2xl border border-[#242D28] bg-[#101613] shadow-md transition-all duration-200 hover:border-[#8B4DFF]/45 hover:bg-[#151C18]"
          >
            <div className="relative aspect-video overflow-hidden bg-black">
              {project.videoUrl ? (
                <video
                  src={project.videoUrl}
                  poster={project.thumbnail || '/assets/images/og-icon-editz.png'}
                  controls
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <ImageWithFallback
                    src={project.thumbnail || '/assets/images/og-icon-editz.png'}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100 pointer-events-none">
                    <div className="rounded-full bg-[#8B4DFF] p-3 text-white shadow-md">
                      <Play className="h-5 w-5 fill-white ml-0.5" />
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="p-5 space-y-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#8B4DFF]">{project.category || 'Portfolio'}</span>
              <h3 className="text-lg font-bold text-[#F5F5F7] group-hover:text-white transition-colors">{project.title}</h3>
              <p className="text-xs leading-relaxed text-[#707873] font-normal">{project.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  )
})

export default FeaturedProjectsSection
