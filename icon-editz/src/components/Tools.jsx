import React from 'react'
import { motion } from 'framer-motion'
import { useCmsPage } from '../services/cms'
import { staggerContainer, fadeInUp, scaleIn } from '../utils/animations'
import { BsCameraVideo, BsStars } from 'react-icons/bs'
import { FiCpu, FiLayers, FiScissors } from 'react-icons/fi'

export default function Tools() {
  const { content } = useCmsPage('Homepage')
  const toolsData = content.Tools?.items || []
  const iconMap = {
    CapCut: FiScissors,
    'Adobe Premiere Pro': FiLayers,
    'Adobe After Effects': FiCpu,
    'DaVinci Resolve': BsCameraVideo,
  }

  return (
    <section id="tools" className="relative py-20 md:py-28 bg-transparent">
      <div className="container-custom">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {/* Section Title */}
          <motion.div variants={fadeInUp} className="mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8B4DFF]">
              SOFTWARE & TOOLS
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#FFFFFF] mt-1">
              Production Stack
            </h2>
            <div className="w-16 h-1 bg-[#8B4DFF] mt-4 rounded-full" />
          </motion.div>

          {/* Tools Grid (Matches Rules: Cards #110D18, icons #8B4DFF, progress track #292033, progress #8B4DFF) */}
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {toolsData.map((tool, index) => {
              const IconComponent = iconMap[tool.name] || BsStars

              return (
                <motion.div
                  key={tool.id}
                  variants={scaleIn}
                  custom={index}
                  whileHover={{ y: -6 }}
                  className="rounded-2xl border border-[#292033] bg-[#110D18] p-8 text-center group cursor-pointer hover:border-[#46315C] transition-all shadow-sm flex flex-col justify-between"
                >
                  <div>
                    {/* Icon (#8B4DFF) */}
                    <div className="mb-6 flex justify-center">
                      <div className="text-5xl text-[#8B4DFF] group-hover:scale-110 transition-transform">
                        <IconComponent />
                      </div>
                    </div>

                    {/* Name */}
                    <h3 className="text-xl font-bold text-[#FFFFFF] mb-2">{tool.name}</h3>

                    {/* Description */}
                    <p className="text-[#B8B2C2] text-xs leading-relaxed mb-6">{tool.description}</p>
                  </div>

                  {/* Proficiency Bar (Track #292033, Bar #8B4DFF) */}
                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1.5 text-xs">
                      <span className="text-[#777080]">Proficiency</span>
                      <span className="font-bold text-[#8B4DFF]">
                        {tool.proficiency}%
                      </span>
                    </div>
                    <div className="w-full bg-[#292033] rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${tool.proficiency}%` }}
                        transition={{ duration: 0.8, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="h-full bg-[#8B4DFF] rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Additional Software Container */}
          <motion.div variants={fadeInUp} className="mt-12 p-8 rounded-2xl border border-[#292033] bg-[#110D18] shadow-sm">
            <h3 className="text-xl font-bold text-[#FFFFFF] mb-6">Additional Software Experience</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                'Filmora',
                'HitFilm Express',
                'Vegas Pro',
                'Lightroom',
                'Photoshop',
                'Audition',
                'Blender',
                'Cinema 4D',
              ].map((software) => (
                <div
                  key={software}
                  className="px-4 py-3 bg-[#171021] border border-[#292033] rounded-xl text-center text-xs font-semibold text-[#B8B2C2] hover:text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-colors"
                >
                  {software}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
