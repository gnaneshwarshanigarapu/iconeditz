import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import SectionShell from './SectionShell'
import CmsVideo from '../common/CmsVideo'

const cardMotion = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const FeaturedProjectsSection = memo(function FeaturedProjectsSection({ visibleProjects = [], content = {} }) {
  const eyebrow = content.eyebrow || 'PORTFOLIO'
  const title = content.heading || 'Featured Projects'
  const description = content.description || 'Explore recent motion graphics, color grading, and editorial projects crafted for creators and brands.'

  if (content.visible === false) return null

  return (
    <SectionShell id="projects-home" eyebrow={eyebrow} title={title} description={description}>
      <div className="grid gap-6 md:grid-cols-3">
        {visibleProjects.map((project, index) => (
          <motion.div
            key={project.id || project.title || index}
            variants={cardMotion}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="group rounded-2xl border border-[#292033] bg-[#110D18] overflow-hidden hover:border-[#46315C] transition-all h-full flex flex-col shadow-sm"
          >
            <CmsVideo
              videoUrl={project.videoUrl || project.video}
              thumbnailUrl={project.thumbnailUrl || project.thumbnail || project.image_url || project.image}
              aspectRatio={project.aspectRatio || '16:9'}
              fitMode={project.fitMode || 'contain'}
              autoplay={Boolean(project.autoplay ?? project.videoSettings?.autoplay ?? false)}
              muted={Boolean((project.autoplay ?? project.videoSettings?.autoplay ?? false) ? true : (project.muted ?? project.videoSettings?.muted ?? true))}
              loop={Boolean(project.loop ?? project.videoSettings?.loop ?? false)}
              showControls={Boolean(project.showControls ?? project.videoSettings?.controls ?? true)}
              playsInline
              title={project.title}
            />

            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[#8B4DFF] text-xs font-semibold uppercase tracking-wider mb-1">
                  {project.category || 'Featured'}
                </p>
                <h3 className="text-lg font-bold text-[#FFFFFF] mb-2">{project.title}</h3>
                <p className="text-[#B8B2C2] text-xs leading-relaxed line-clamp-2">{project.description}</p>
              </div>

              <a
                href="/projects"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#8B4DFF] hover:underline"
              >
                <span>View Details</span> <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  )
})

export default FeaturedProjectsSection
