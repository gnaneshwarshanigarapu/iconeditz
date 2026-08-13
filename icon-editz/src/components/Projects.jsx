import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCmsPage } from '../services/cms'
import { useCMS } from '../hooks/useCMS'
import { staggerContainer, fadeInUp, scaleIn } from '../utils/animations'
import { FiX, FiExternalLink } from 'react-icons/fi'
import { resolveVideoUrl, resolveMediaUrl } from '../utils/media'
import CmsVideo from './common/CmsVideo'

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
  // 1. ALL HOOKS MUST EXECUTE AT TOP-LEVEL IN CONSTANT ORDER ON EVERY RENDER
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

  // 2. CONDITIONAL VISIBILITY CHECK AFTER ALL HOOKS
  if (cmsSection.visible === false || cmsSection.status === 'draft') {
    return null
  }

  const sectionSubtitle = cmsSection.subtitle || cmsSection.eyebrow || 'PORTFOLIO'
  const sectionTitle = cmsSection.title || cmsSection.heading || 'Featured Work'
  const sectionDescription = cmsSection.description || 'Explore recent motion graphics, color grading, and editorial projects crafted for creators and brands.'

  return (
    <section id="projects" className="relative py-20 md:py-28 bg-transparent">
      <div className="container-custom">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {/* Dynamic Section Header */}
          <motion.div variants={fadeInUp} className="mb-12 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8B4DFF]">
              {sectionSubtitle}
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-1">
              {sectionTitle}
            </h2>
            <p className="text-sm text-[#B8B2C2] max-w-xl mx-auto mt-2">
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
                      ? 'bg-[#171021] text-[#8B4DFF] border border-[#8B4DFF]/40'
                      : 'bg-[#110D18] text-[#B8B2C2] border border-[#292033] hover:text-[#FFFFFF] hover:border-[#46315C]'
                  }`}
                >
                  {category}
                </motion.button>
              ))}
            </motion.div>
          )}

          {/* Responsive Projects Grid Supporting Mixed Aspect Ratios */}
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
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
                  className="group"
                >
                  <div className="rounded-2xl border border-[#292033] bg-[#110D18] overflow-hidden hover:border-[#46315C] transition-all h-full flex flex-col shadow-sm">
                    {/* Unified CmsVideo Component */}
                    <CmsVideo
                      videoUrl={project.videoUrl}
                      thumbnailUrl={project.thumbnailUrl}
                      aspectRatio={project.aspectRatio}
                      fitMode={project.fitMode}
                      autoplay={project.autoplay}
                      muted={project.muted}
                      loop={project.loop}
                      showControls={project.showControls}
                      playsInline
                      title={project.title}
                      onClick={() => setSelectedProject(project)}
                    />

                    <div className="p-6 flex-1 flex flex-col cursor-pointer" onClick={() => setSelectedProject(project)}>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <p className="text-[#8B4DFF] text-xs font-semibold uppercase tracking-wider">
                          {project.category}
                        </p>
                        {project.client && (
                          <span className="text-[10px] text-[#777080] font-medium">
                            {project.client}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-[#FFFFFF] mb-2">
                        {project.title}
                      </h3>
                      <p className="text-[#B8B2C2] text-xs leading-relaxed mb-4">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 mt-auto pt-2">
                        <div className="flex flex-wrap gap-2">
                          {project.tags.map((tag, tagIdx) => (
                            <span
                              key={typeof tag === 'string' ? tag : tagIdx}
                              className="text-[11px] px-2.5 py-0.5 bg-[#8B4DFF]/15 border border-[#8B4DFF]/30 text-[#FFFFFF] rounded-full font-medium"
                            >
                              {String(tag)}
                            </span>
                          ))}
                        </div>
                        {project.projectLink && (
                          <a
                            href={project.projectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs text-[#8B4DFF] hover:underline font-semibold"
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

      {/* Project Video Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl border border-[#292033] bg-[#110D18] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="relative bg-[#110D18]">
                <CmsVideo
                  videoUrl={selectedProject.videoUrl}
                  thumbnailUrl={selectedProject.thumbnailUrl}
                  aspectRatio={selectedProject.aspectRatio || '16:9'}
                  fitMode={selectedProject.fitMode || 'contain'}
                  autoplay={true}
                  muted={false}
                  loop={selectedProject.loop}
                  showControls={true}
                  playsInline
                  title={selectedProject.title}
                />
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="absolute right-4 top-4 z-20 rounded-full border border-[#292033] bg-[#070509]/80 p-2 text-white hover:bg-[#8B4DFF]"
                  aria-label="Close project preview"
                >
                  <FiX />
                </button>
              </div>

              <div className="p-6 md:p-8">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-[#8B4DFF] text-xs font-semibold uppercase tracking-wider">
                    {selectedProject.category}
                  </p>
                  {selectedProject.client && (
                    <span className="text-xs text-[#777080]">Client: {selectedProject.client}</span>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-[#FFFFFF] mb-3">{selectedProject.title}</h2>
                <p className="text-[#B8B2C2] text-sm leading-relaxed mb-6">{selectedProject.description}</p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedProject.tags.map((tag, tagIdx) => (
                    <span
                      key={typeof tag === 'string' ? tag : tagIdx}
                      className="text-xs px-3 py-1 bg-[#8B4DFF]/15 border border-[#8B4DFF]/30 text-[#FFFFFF] rounded-full"
                    >
                      {String(tag)}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  {selectedProject.projectLink && (
                    <a
                      href={selectedProject.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#8B4DFF] hover:bg-[#A66BFF] rounded-xl text-white font-bold text-xs shadow-md transition-all"
                    >
                      <span>Visit Project</span>
                      <FiExternalLink />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-bold text-xs transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
