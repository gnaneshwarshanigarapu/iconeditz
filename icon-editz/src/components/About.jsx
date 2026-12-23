import React from 'react'
import { motion } from 'framer-motion'
import { useCmsPage } from '../services/cms'
import { staggerContainer, fadeInUp, fadeInLeft, fadeInRight } from '../utils/animations'

const hasContent = (value) => {
  if (Array.isArray(value)) return value.length > 0
  if (value && typeof value === 'object') return Object.keys(value).length > 0
  return Boolean(value)
}

export default function About() {
  const { content } = useCmsPage('about')
  const hero = content.hero || {}
  const story = content.story || content.about || {}
  const stats = hasContent(content.stats?.items)
    ? content.stats.items
    : [
        { label: 'Asset Packs', value: '50+' },
        { label: 'Projects Completed', value: '120+' },
        { label: 'Pro Software Tools', value: '5+' },
        { label: 'Creative Excellence', value: '100%' },
      ]

  const skillsSection = content.skills || {}
  const skills = hasContent(skillsSection.items)
    ? skillsSection.items
    : [
        { skill: 'Video Editing & Pacing', level: 98 },
        { skill: 'After Effects Motion Graphics', level: 95 },
        { skill: 'Color Grading & LUT Styling', level: 90 },
        { skill: '3D Lyric Videos & VFX', level: 88 },
      ]

  return (
    <section id="about" className="relative py-24 bg-[#09090D] text-[#FFFFFF] overflow-hidden border-y border-[#292630]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="space-y-16"
        >
          {/* Section Header */}
          <motion.div variants={fadeInUp} className="text-center lg:text-left space-y-3">
            <span className="inline-flex rounded-full border border-[#292630] bg-[#15141B] px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-[#A879FF]">
              {hero.eyebrow || 'STUDIO STORY & PHILOSOPHY'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-[#FFFFFF] tracking-tight">
              {hero.heading || 'More Than Editing. We Create Experiences.'}
            </h2>
            <div className="w-16 h-1 bg-[#7547F8] rounded-full mx-auto lg:mx-0" />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Brand Story */}
            <motion.div variants={fadeInLeft} className="lg:col-span-6 space-y-6">
              <div className="rounded-3xl border border-[#292630] bg-[#15141B] p-8 shadow-sm space-y-6">
                <h3 className="text-xl font-extrabold text-[#FFFFFF]">
                  {story.heading || story.title || 'Crafting Visual Stories That Stand Out'}
                </h3>
                <p className="text-base text-[#AAA6B5] leading-relaxed font-medium">
                  {story.description ||
                    'ICON EDITZ is a creative studio focused on transforming ideas into engaging visual experiences through video editing, motion graphics, branding and digital creative resources.'}
                </p>
                <p className="text-sm text-[#7C7888] leading-relaxed font-normal">
                  {story.eyebrow ||
                    story.subtitle ||
                    'Our mission is simple: empower filmmakers, creators, and brands with cutting-edge visual aesthetics, drag-and-drop editing packs, and cinematic storytelling techniques that command attention.'}
                </p>

                {/* Key Pillars */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl border border-[#292630] bg-[#201D29] p-4">
                    <p className="text-xs font-extrabold text-[#C4ADFF] uppercase tracking-wider">Creative Excellence</p>
                    <p className="text-[11px] text-[#AAA6B5] mt-1">Rhythm & transition precision</p>
                  </div>
                  <div className="rounded-2xl border border-[#292630] bg-[#201D29] p-4">
                    <p className="text-xs font-extrabold text-[#C4ADFF] uppercase tracking-wider">Visual Storytelling</p>
                    <p className="text-[11px] text-[#AAA6B5] mt-1">Narrative-driven pacing</p>
                  </div>
                  <div className="rounded-2xl border border-[#292630] bg-[#201D29] p-4">
                    <p className="text-xs font-extrabold text-[#C4ADFF] uppercase tracking-wider">Digital Innovation</p>
                    <p className="text-[11px] text-[#AAA6B5] mt-1">Drag & drop workflows</p>
                  </div>
                  <div className="rounded-2xl border border-[#292630] bg-[#201D29] p-4">
                    <p className="text-xs font-extrabold text-[#C4ADFF] uppercase tracking-wider">Quality Delivery</p>
                    <p className="text-[11px] text-[#AAA6B5] mt-1">4K export & brand-ready</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Stats & Skill Progress */}
            <motion.div variants={fadeInRight} className="lg:col-span-6 space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                {stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    className="rounded-2xl border border-[#292630] bg-[#15141B] p-5 text-center shadow-sm"
                  >
                    <p className="text-3xl font-black text-[#FFFFFF]">
                      {stat.value}
                    </p>
                    <p className="text-xs font-semibold text-[#AAA6B5] mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Core Skills Progress */}
              <div className="rounded-3xl border border-[#292630] bg-[#15141B] p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-extrabold text-[#FFFFFF] mb-4">{skillsSection.heading || 'Core Creative Capabilities'}</h3>
                <div className="space-y-4">
                  {skills.map((item, index) => {
                    const skillName = item.skill || item.name || item.title
                    const pct = item.level || item.percentage || item.value || 90
                    return (
                      <div key={index} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-[#FFFFFF]">{skillName}</span>
                          <span className="text-[#C4ADFF] bg-[#201D29] border border-[#292630] px-2 py-0.5 rounded-full text-[10px]">{pct}%</span>
                        </div>
                        <div className="w-full bg-[#292630] rounded-full h-2 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="h-full bg-gradient-to-r from-[#7547F8] to-[#A879FF] rounded-full"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
