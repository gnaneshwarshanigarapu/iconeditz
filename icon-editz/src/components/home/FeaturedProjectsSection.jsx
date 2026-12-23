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
          const videoPreviewSrc = videoSrc ? (videoSrc.includes('#t=') ? videoSrc : `${videoSrc}#t=1.2`) : ''
          const posterSrc = resolveMediaUrl(project.thumbnailUrl || project.thumbnail || project.image_url || project.image || '', '')

          return (
            <motion.div
              key={project.id || project.title || index}
              variants={cardMotion}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="group flex flex-col h-full"
            >
              <div
                className="rounded-2xl border border-[#292630] bg-[#15141B] overflow-hidden hover:border-[#7547F8]/50 transition-all duration-300 h-full flex flex-col shadow-lg cursor-pointer"
                onClick={() => setSelectedProject(project)}
              >
                {/* Fixed Responsive 16:9 Thumbnail Area */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#101015]">
                  {posterSrc ? (
                    <img
                      src={posterSrc}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : videoPreviewSrc ? (
                    <video
                      src={videoPreviewSrc}
                      preload="metadata"
                      muted
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#101015] p-6 text-center text-xs font-medium text-[#7C7888]">
                      Preview unavailable
                    </div>
                  )}

                  {/* Centered Circular Purple Play Button */}
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#09090D]/25 transition-colors duration-300 group-hover:bg-[#09090D]/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7547F8] group-hover:bg-[#A879FF] text-[#FFFFFF] shadow-glow-purple transition-all duration-300 group-hover:scale-110">
                      <FiPlay className="text-lg ml-0.5 fill-white text-white" />
                    </div>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[#A879FF] text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5">
                      {project.category || 'Featured'}
                    </p>
                    <h3 className="text-lg font-bold text-[#FFFFFF] mb-2 line-clamp-1">{project.title}</h3>
                    <p className="text-[#AAA6B5] text-sm leading-relaxed line-clamp-2">{project.description}</p>
                  </div>

                  <a
                    href="/projects"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#C4ADFF] hover:text-[#FFFFFF] transition-colors pt-3 border-t border-[#292630]/80"
                  >
                    <span>View Project</span> <ArrowRight className="h-3.5 w-3.5" />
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
