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
    thumbnailUrl: resolveMediaUrl(item.videoThumbnailUrl || item.video_thumbnail_url || item.thumbnailUrl || item.thumbnail || item.image_url || item.image || ''),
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
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-1">
              {sectionTitle}
            </h2>
            <p className="text-sm text-[#B3BDB8] max-w-xl mx-auto mt-2">
              {sectionDescription}
            </p>
          </motion.div>

          {/* Category Filter Pills */}
          {categories.length > 1 && (
            <motion.div variants={fadeInUp} className="flex flex-wrap justify-center gap-2 mb-12">
              {categories.map((category) => (
                <motion.button
                  key={category}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                    selectedCategory === category
                      ? 'bg-[#202923] text-[#C4A5FF] border border-[#8B45F7]/45 shadow-glow-purple'
                      : 'bg-[#111A16] text-[#B3BDB8] border border-[#27312D] hover:text-[#FFFFFF] hover:border-[#3A4741]'
                  }`}
                >
                  {category}
                </motion.button>
              ))}
            </motion.div>
          )}

          {/* Responsive Projects Grid with Uniform 16:9 Card Heights */}
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            <AnimatePresence>
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id || project.title || index}
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -6 }}
                  className="group flex flex-col h-full"
                >
                  <div
                    className="rounded-2xl border border-[#27312D] bg-[#111A16] overflow-hidden hover:border-[#8B45F7]/50 transition-all h-full flex flex-col shadow-sm cursor-pointer"
                    onClick={() => setSelectedProject(project)}
                  >
                    {/* Consistent 16:9 Thumbnail Container */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#080E0C]">
                      {project.thumbnailUrl ? (
                        <img
                          src={project.thumbnailUrl}
                          alt={project.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : project.videoUrl ? (
                        <video
                          src={project.videoUrl}
                          preload="metadata"
                          muted
                          playsInline
                          className="h-full w-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs font-semibold text-[#73807A]">
                          No preview available
                        </div>
                      )}

                      {/* Centered Circular Purple Play Button */}
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#080E0C]/35 transition-opacity duration-300 group-hover:bg-[#080E0C]/15">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8B45F7] group-hover:bg-[#A879FF] text-[#FFFFFF] shadow-glow-purple transition-all duration-300 group-hover:scale-110">
                          <FiPlay className="text-xl ml-0.5 fill-white text-white" />
                        </div>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <p className="text-[#A879FF] text-xs font-semibold uppercase tracking-wider">
                            {project.category}
                          </p>
                          {project.client && (
                            <span className="text-[10px] text-[#73807A] font-medium">
                              {project.client}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-[#FFFFFF] mb-2 line-clamp-1">
                          {project.title}
                        </h3>
                        <p className="text-[#B3BDB8] text-xs leading-relaxed line-clamp-2 mb-4">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 mt-auto pt-2">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag, tagIdx) => (
                            <span
                              key={typeof tag === 'string' ? tag : tagIdx}
                              className="text-[10px] px-2.5 py-0.5 bg-[#8B45F7]/15 border border-[#8B45F7]/30 text-[#C4A5FF] rounded-full font-medium"
                            >
                              #{String(tag)}
                            </span>
                          ))}
                        </div>
                        {project.projectLink && (
                          <a
                            href={project.projectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs text-[#A879FF] hover:text-[#C4A5FF] hover:underline font-semibold"
                          >
                            <span>View</span> <FiExternalLink className="text-[10px]" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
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
