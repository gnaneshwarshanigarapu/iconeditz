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
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project, index) => (
          <motion.div
            key={project.id || project.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.06, duration: 0.35 }}
            className="group overflow-hidden rounded-3xl border border-purple-500/20 bg-[#0e081f]/90 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/50 hover:shadow-purple-900/40"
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
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100 pointer-events-none">
                    <div className="rounded-full bg-gradient-to-br from-violet-600 to-purple-600 p-4 text-white shadow-lg shadow-purple-900/50">
                      <Play className="h-6 w-6 fill-white" />
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="p-6 space-y-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-purple-400">{project.category || 'Portfolio'}</span>
              <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors">{project.title}</h3>
              <p className="text-xs leading-relaxed text-text-muted font-normal">{project.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  )
})

export default FeaturedProjectsSection
