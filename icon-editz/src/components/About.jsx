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
    <section id="about" className="relative py-24 bg-[#080E0C] overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-0 -z-10 h-96 w-96 rounded-full bg-[#8B45F7]/10 blur-[120px] pointer-events-none" />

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
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#A879FF]">
              {hero.eyebrow || 'STUDIO STORY & PHILOSOPHY'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-[#FFFFFF] tracking-tight">
              {hero.heading || 'ABOUT ICON EDITZ'}
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-[#8B45F7] to-[#A879FF] rounded-full mx-auto lg:mx-0" />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Brand Story */}
            <motion.div variants={fadeInLeft} className="lg:col-span-6 space-y-6">
              <div className="rounded-3xl border border-[#27312D] bg-[#111A16]/95 p-8 shadow-2xl space-y-6 backdrop-blur-xl">
                <h3 className="text-xl font-extrabold text-[#FFFFFF]">
                  {story.heading || story.title || 'Crafting Visual Stories That Stand Out'}
                </h3>
                <p className="text-base text-[#B3BDB8] leading-relaxed font-medium">
                  {story.description ||
                    'Icon Editz is a premium creative studio and digital asset hub specializing in high-impact video editing, motion graphics, color grading, and creator templates.'}
                </p>
                <p className="text-sm text-[#73807A] leading-relaxed font-normal">
                  {story.eyebrow ||
                    story.subtitle ||
                    'Our mission is simple: empower filmmakers, creators, and brands with cutting-edge visual aesthetics, drag-and-drop editing packs, and cinematic storytelling techniques that command attention.'}
                </p>

                {/* Key Pillars */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl border border-[#27312D] bg-[#202923]/60 p-4">
                    <p className="text-xs font-extrabold text-[#C4A5FF] uppercase tracking-wider">Cinematic Pacing</p>
                    <p className="text-[11px] text-[#B3BDB8] mt-1">Rhythm & transition perfection</p>
                  </div>
                  <div className="rounded-2xl border border-[#27312D] bg-[#202923]/60 p-4">
                    <p className="text-xs font-extrabold text-[#C4A5FF] uppercase tracking-wider">Pro Presets</p>
                    <p className="text-[11px] text-[#B3BDB8] mt-1">Drag & drop workflows</p>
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
                    className="rounded-2xl border border-[#27312D] bg-[#111A16]/95 p-5 text-center shadow-xl backdrop-blur-xl"
                  >
                    <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#A879FF] to-[#C4A5FF]">
                      {stat.value}
                    </p>
                    <p className="text-xs font-semibold text-[#B3BDB8] mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Core Skills Progress */}
              <div className="rounded-3xl border border-[#27312D] bg-[#111A16]/95 p-8 shadow-2xl space-y-6 backdrop-blur-xl">
                <h3 className="text-lg font-extrabold text-[#FFFFFF] mb-4">{skillsSection.heading || 'Core Creative Capabilities'}</h3>
                <div className="space-y-4">
                  {skills.map((item, index) => {
                    const skillName = item.skill || item.name || item.title
                    const pct = item.level || item.percentage || item.value || 90
                    return (
                      <div key={index} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-[#FFFFFF]">{skillName}</span>
                          <span className="text-[#A879FF]">{pct}%</span>
                        </div>
                        <div className="w-full bg-[#27312D] rounded-full h-2 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="h-full bg-gradient-to-r from-[#8B45F7] to-[#A879FF] rounded-full"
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
