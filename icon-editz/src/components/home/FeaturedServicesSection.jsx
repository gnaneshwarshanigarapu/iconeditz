import React, { memo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import SectionShell from './SectionShell'

const cardMotion = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
}

const FeaturedServicesSection = memo(function FeaturedServicesSection({ servicesPage = {}, featuredServices = [] }) {
  if (!featuredServices || featuredServices.length === 0) return null

  return (
    <SectionShell
      id="services"
      eyebrow={servicesPage.homeServices?.label || 'WHAT WE DO'}
      title={servicesPage.homeServices?.heading || 'High-Impact Video Editing & Motion Graphics'}
      description={servicesPage.homeServices?.description || 'From viral short-form reels to 3D lyric videos and brand assets, we craft visual content that demands attention.'}
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {featuredServices.map((service, index) => (
          <motion.div
            key={service.id || service.title}
            variants={cardMotion}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="group rounded-3xl border border-purple-500/20 bg-[#0e081f]/90 p-7 backdrop-blur-xl shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/50 hover:shadow-purple-900/30"
          >
            <div className="inline-flex rounded-2xl border border-purple-500/30 bg-purple-950/50 p-3 text-purple-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-white group-hover:text-purple-300 transition-colors">{service.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">{service.description}</p>
          </motion.div>
        ))}
      </div>

      {servicesPage.homeServices?.buttonVisible !== false && (
        <div className="mt-10 flex justify-center">
          <Link
            to={servicesPage.homeServices?.buttonUrl || '/services'}
            className="group inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-gradient-to-r from-violet-600/30 via-purple-600/30 to-indigo-600/30 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-900/30 hover:border-purple-400 hover:shadow-purple-900/60 transition-all"
          >
            <span>{servicesPage.homeServices?.buttonText || 'Explore All Services'}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      )}
    </SectionShell>
  )
})

export default FeaturedServicesSection
