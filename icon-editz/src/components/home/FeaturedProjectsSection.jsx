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
            className="group overflow-hidden rounded-2xl border border-[#292033] bg-[#110D18] shadow-md transition-all duration-200 hover:border-[#46315C] hover:bg-[#171021]"
          >
            <div className="relative aspect-video overflow-hidden bg-black">
              {project.videoUrl || project.video ? (
                <video
                  src={project.videoUrl || project.video}
                  poster={project.thumbnail || project.image_url || '/assets/images/og-icon-editz.png'}
                  autoPlay={project.videoSettings?.autoplay ?? false}
                  muted={(project.videoSettings?.autoplay ?? false) ? true : (project.videoSettings?.muted ?? true)}
                  loop={project.videoSettings?.loop ?? false}
                  controls={project.videoSettings?.controls ?? true}
                  playsInline
                  preload="metadata"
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
