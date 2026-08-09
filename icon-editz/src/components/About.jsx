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
  const { content } = useCmsPage('About Page')
  const hero = content.Hero || {}
  const story = content.Story || content.About || {}
  const stats = hasContent(content.Stats?.items)
    ? content.Stats.items
    : [
        { label: 'Asset Packs', value: '50+' },
        { label: 'Projects Completed', value: '120+' },
        { label: 'Pro Software Tools', value: '5+' },
        { label: 'Creative Excellence', value: '100%' },
      ]

  const skills = hasContent(content.Skills?.items)
    ? content.Skills.items
    : [
        { skill: 'Video Editing & Pacing', level: 98 },
        { skill: 'After Effects Motion Graphics', level: 95 },
        { skill: 'Color Grading & LUT Styling', level: 90 },
        { skill: '3D Lyric Videos & VFX', level: 88 },
      ]

  return (
    <section id="about" className="relative py-24 bg-[#08050f] overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-0 -z-10 h-96 w-96 rounded-full bg-purple-900/15 blur-[120px] pointer-events-none" />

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
            <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">
              {hero.eyebrow || 'STUDIO STORY & PHILOSOPHY'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {hero.heading || 'ABOUT ICON EDITZ'}
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full mx-auto lg:mx-0" />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Brand Story */}
            <motion.div variants={fadeInLeft} className="lg:col-span-6 space-y-6">
              <div className="rounded-3xl border border-purple-500/20 bg-[#0e081f]/90 p-8 shadow-2xl space-y-6 backdrop-blur-xl">
                <h3 className="text-xl font-extrabold text-white">
                  {story.heading || story.title || 'Crafting Visual Stories That Stand Out'}
                </h3>
                <p className="text-base text-text-muted leading-relaxed font-medium">
                  {story.description ||
                    hero.description ||
                    'Icon Editz is a premium creative studio and digital asset hub specializing in high-impact video editing, motion graphics, color grading, and creator templates.'}
                </p>
                {story.eyebrow && (
                  <p className="text-sm text-text-muted leading-relaxed font-normal">
                    {story.eyebrow}
                  </p>
                )}
                <p className="text-sm text-text-muted leading-relaxed font-normal">
                  Our mission is simple: empower filmmakers, creators, and brands with cutting-edge visual aesthetics, drag-and-drop editing packs, and cinematic storytelling techniques that command attention.
                </p>

                {/* Key Pillars */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-extrabold text-purple-300 uppercase tracking-wider">Cinematic Pacing</p>
                    <p className="text-[11px] text-text-muted mt-1">Rhythm & transition perfection</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-extrabold text-purple-300 uppercase tracking-wider">Pro Presets</p>
                    <p className="text-[11px] text-text-muted mt-1">Drag & drop workflows</p>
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
                    className="rounded-2xl border border-purple-500/20 bg-[#0e081f]/90 p-5 text-center shadow-xl backdrop-blur-xl"
                  >
                    <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-300">
                      {stat.value}
                    </p>
                    <p className="text-xs font-semibold text-text-muted mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Core Skills Progress */}
              <div className="rounded-3xl border border-purple-500/20 bg-[#0e081f]/90 p-8 shadow-2xl space-y-6 backdrop-blur-xl">
                <h3 className="text-lg font-extrabold text-white mb-4">Core Creative Capabilities</h3>
                <div className="space-y-4">
                  {skills.map((item, index) => {
                    const skillName = item.skill || item.name || item.title
                    const pct = item.level || item.percentage || item.value || 90
                    return (
                      <div key={index} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-white">{skillName}</span>
                          <span className="text-purple-400">{pct}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="h-full bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-500 rounded-full"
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
