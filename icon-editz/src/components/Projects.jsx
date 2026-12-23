import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCmsPage } from '../services/cms'
import { useCMS } from '../hooks/useCMS'
import { staggerContainer, fadeInUp, scaleIn } from '../utils/animations'
import { FiPlay, FiExternalLink } from 'react-icons/fi'
import { resolveVideoUrl, resolveMediaUrl } from '../utils/media'
import VideoPreviewModal from './common/VideoPreviewModal'

/**
 * Normalizes raw project record from Supabase or CMS into canonical shape.
 */
function normalizeProject(item) {
  if (!item || typeof item !== 'object') return null

  const tags = Array.isArray(item.tags)
    ? item.tags
    : typeof item.tags === 'string'
    ? item.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : []

  const category = typeof item.category === 'object' ? item.category?.name || 'Featured' : String(item.category || 'Featured')

  return {
    id: item.id || item.slug || String(Math.random()),
    title: String(item.title || item.name || 'Untitled Project'),
    slug: String(item.slug || ''),
    category,
    description: String(item.description || ''),
    client: String(item.client || ''),
    projectLink: item.projectLink || item.project_url || item.url || '',
    videoUrl: resolveVideoUrl(item.videoUrl || item.video || item.demo_video || item.demoVideo || ''),
    thumbnailUrl: resolveMediaUrl(item.videoThumbnailUrl || item.video_thumbnail_url || item.thumbnailUrl || item.thumbnail || item.image_url || item.image || '', ''),
    aspectRatio: item.aspectRatio || item.aspect_ratio || 'auto',
    fitMode: item.fitMode || item.fit_mode || 'contain',
    autoplay: Boolean(item.autoplay ?? item.auto_play ?? item.videoSettings?.autoplay ?? false),
    muted: Boolean((item.autoplay ?? item.auto_play ?? item.videoSettings?.autoplay ?? false) ? true : (item.muted ?? item.videoSettings?.muted ?? true)),
    loop: Boolean(item.loop ?? item.videoSettings?.loop ?? false),
    showControls: Boolean(item.showControls ?? item.videoSettings?.controls ?? true),
    visible: item.visible !== false && item.status !== 'draft',
    sortOrder: Number(item.sortOrder ?? item.sort_order ?? 0),
    tags,
  }
}

export default function Projects() {
  const { content = {} } = useCmsPage('projects')
  const { data: managedProjects = [] } = useCMS({ collection: 'projects' })

  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)

  const cmsSection = useMemo(() => {
    return content.portfolio || content.projects || {}
  }, [content])

  const cmsItems = useMemo(() => {
    return cmsSection.items || content.Portfolio?.items || content.Projects?.items || []
  }, [cmsSection, content])

  const rawData = useMemo(() => {
    const list = cmsItems.length ? cmsItems : managedProjects
    return (Array.isArray(list) ? list : [])
      .map(normalizeProject)
      .filter((item) => item && item.visible)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }, [cmsItems, managedProjects])

  const categories = useMemo(() => {
    return ['All', ...new Set(rawData.map((p) => p.category).filter(Boolean))]
  }, [rawData])

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return rawData
    return rawData.filter((p) => p.category === selectedCategory)
  }, [rawData, selectedCategory])

  if (cmsSection.visible === false || cmsSection.status === 'draft') {
    return null
  }

  const sectionSubtitle = cmsSection.subtitle || cmsSection.eyebrow || 'PORTFOLIO'
  const sectionTitle = cmsSection.title || cmsSection.heading || 'Featured Work'
  const sectionDescription = cmsSection.description || 'Explore recent motion graphics, color grading, and editorial projects crafted for creators and brands.'

  return (
    <section id="projects" className="relative py-20 md:py-28 bg-transparent">
      <div className="container-custom max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {/* Dynamic Section Header */}
          <motion.div variants={fadeInUp} className="mb-12 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#A879FF]">
              {sectionSubtitle}
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-2 tracking-tight">
              {sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#AAA6B5] max-w-2xl mx-auto mt-3">
              {sectionDescription}
            </p>
          </motion.div>

          {/* Category Filter Pills */}
          {categories.length > 1 && (
            <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-2.5 mb-14">
              {categories.map((category) => (
                <motion.button
                  key={category}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                    selectedCategory === category
                      ? 'bg-[#7547F8] text-[#FFFFFF] shadow-glow-purple'
                      : 'bg-[#15141B] text-[#AAA6B5] border border-[#292630] hover:text-[#FFFFFF] hover:border-[#7547F8]/40'
                  }`}
                >
                  {category}
                </motion.button>
              ))}
            </motion.div>
          )}

          {/* Responsive Editorial Portfolio Grid: 3-col desktop, 2-col tablet, 1-col mobile */}
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
            <AnimatePresence>
              {filteredProjects.map((project, index) => {
                const videoPreviewSrc = project.videoUrl
                  ? project.videoUrl.includes('#t=')
                    ? project.videoUrl
                    : `${project.videoUrl}#t=1.2`
                  : ''
                return (
                <motion.div
                  key={project.id || project.title || index}
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.04 }}
                  whileHover={{ y: -4 }}
                  className="group flex flex-col h-full"
                >
                  <div
                    className="rounded-2xl border border-[#292630] bg-[#15141B] overflow-hidden hover:border-[#7547F8]/50 transition-all duration-300 h-full flex flex-col shadow-lg cursor-pointer"
                    onClick={() => setSelectedProject(project)}
                  >
                    {/* Large 16:9 Thumbnail Container */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#101015]">
                      {project.thumbnailUrl ? (
                        <img
                          src={project.thumbnailUrl}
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
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#101015] p-6 text-center text-xs font-medium text-[#7C7888]">
                          <span>Preview unavailable</span>
                        </div>
                      )}

                      {/* Subtle Gradient Scrim + Centered Purple Play Button */}
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#09090D]/25 transition-colors duration-300 group-hover:bg-[#09090D]/10">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7547F8] group-hover:bg-[#A879FF] text-[#FFFFFF] shadow-glow-purple transition-all duration-300 group-hover:scale-110">
                          <FiPlay className="text-lg ml-0.5 fill-white text-white" />
                        </div>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-[#A879FF] text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5">
                          {project.category}
                        </p>
                        <h3 className="text-lg font-bold text-[#FFFFFF] mb-2 line-clamp-1">
                          {project.title}
                        </h3>
                        <p className="text-[#AAA6B5] text-sm leading-relaxed line-clamp-2">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#292630]/80">
                        <span className="text-xs font-semibold text-[#C4ADFF] group-hover:text-[#FFFFFF] transition-colors">
                          View Project
                        </span>
                        {project.projectLink ? (
                          <a
                            href={project.projectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs text-[#AAA6B5] hover:text-[#FFFFFF] font-medium transition-colors"
                          >
                            <span>External</span> <FiExternalLink className="text-[11px]" />
                          </a>
                        ) : (
                          <FiExternalLink className="text-xs text-[#7C7888] group-hover:text-[#A879FF] transition-colors" />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )})}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {/* Video Preview Modal */}
      {selectedProject && (
        <VideoPreviewModal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          src={selectedProject.videoUrl}
          poster={selectedProject.thumbnailUrl}
          title={selectedProject.title}
          category={selectedProject.category}
          client={selectedProject.client}
          description={selectedProject.description}
          tags={selectedProject.tags}
          projectLink={selectedProject.projectLink}
        />
      )}
    </section>
  )
}
