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
            className="group rounded-3xl border border-[#27312D] bg-[#111A16]/90 p-7 backdrop-blur-xl shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#8B45F7]/50 hover:shadow-glow-purple"
          >
            <div className="inline-flex rounded-2xl border border-[#8B45F7]/35 bg-[#202923]/80 p-3 text-[#A879FF]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-[#FFFFFF] group-hover:text-[#C4A5FF] transition-colors">{service.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#B3BDB8]">{service.description}</p>
          </motion.div>
        ))}
      </div>

      {servicesPage.homeServices?.buttonVisible !== false && (
        <div className="mt-10 flex justify-center">
          <Link
            to={servicesPage.homeServices?.buttonUrl || '/services'}
            className="group inline-flex items-center gap-2 rounded-full border border-[#8B45F7]/40 bg-gradient-to-r from-[#202923] via-[#111A16] to-[#202923] px-7 py-3.5 text-sm font-bold text-[#FFFFFF] shadow-glow-purple hover:border-[#C4A5FF] hover:text-[#C4A5FF] transition-all"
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
