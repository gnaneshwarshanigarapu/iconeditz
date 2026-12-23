import React, { memo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { FiPlay } from 'react-icons/fi'
import SectionShell from './SectionShell'
import VideoPreviewModal from '../common/VideoPreviewModal'
import { resolveVideoUrl, resolveMediaUrl } from '../../utils/media'

const cardMotion = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const FeaturedProjectsSection = memo(function FeaturedProjectsSection({ visibleProjects = [], content = {} }) {
  const [selectedProject, setSelectedProject] = useState(null)

  const eyebrow = content.eyebrow || 'PORTFOLIO'
  const title = content.heading || 'Featured Projects'
  const description = content.description || 'Explore recent motion graphics, color grading, and editorial projects crafted for creators and brands.'

  if (content.visible === false) return null

  return (
    <SectionShell id="projects-home" eyebrow={eyebrow} title={title} description={description}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project, index) => {
          const videoSrc = resolveVideoUrl(project.videoUrl || project.video || project.demo_video || '')
          const posterSrc = resolveMediaUrl(project.thumbnailUrl || project.thumbnail || project.image_url || project.image || '')

          return (
            <motion.div
              key={project.id || project.title || index}
              variants={cardMotion}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="group flex flex-col h-full"
            >
              <div
                className="rounded-2xl border border-[#303030] bg-[#171717] overflow-hidden hover:border-[#C5F542]/50 transition-all h-full flex flex-col shadow-sm cursor-pointer"
                onClick={() => setSelectedProject(project)}
              >
                {/* Fixed Responsive 16:9 Thumbnail Area */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#0A0A0A]">
                  {posterSrc ? (
                    <img
                      src={posterSrc}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : videoSrc ? (
                    <video
                      src={videoSrc}
                      preload="metadata"
                      muted
                      playsInline
                      className="h-full w-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs font-semibold text-[#858585]">
                      No preview available
                    </div>
                  )}

                  {/* Centered Circular Acid Lime Play Button */}
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0A0A0A]/35 transition-opacity duration-300 group-hover:bg-[#0A0A0A]/15">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C5F542] group-hover:bg-[#E1FF85] text-[#0A0A0A] shadow-glow-lime transition-all duration-300 group-hover:scale-110">
                      <FiPlay className="text-xl ml-0.5 fill-[#0A0A0A] text-[#0A0A0A]" />
                    </div>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[#C5F542] text-xs font-semibold uppercase tracking-wider mb-1">
                      {project.category || 'Featured'}
                    </p>
                    <h3 className="text-lg font-bold text-[#FFFFFF] mb-2 line-clamp-1">{project.title}</h3>
                    <p className="text-[#B9B9B9] text-xs leading-relaxed line-clamp-2">{project.description}</p>
                  </div>

                  <a
                    href="/projects"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#C5F542] hover:text-[#E1FF85] hover:underline transition-colors"
                  >
                    <span>View Details</span> <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Video Preview Modal */}
      {selectedProject && (
        <VideoPreviewModal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          src={resolveVideoUrl(selectedProject.videoUrl || selectedProject.video || selectedProject.demo_video || '')}
          poster={resolveMediaUrl(selectedProject.thumbnailUrl || selectedProject.thumbnail || selectedProject.image_url || selectedProject.image || '')}
          title={selectedProject.title}
          category={selectedProject.category}
          client={selectedProject.client}
          description={selectedProject.description}
          tags={selectedProject.tags}
          projectLink={selectedProject.projectLink || selectedProject.url}
        />
      )}
    </SectionShell>
  )
})

export default FeaturedProjectsSection
