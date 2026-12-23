import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import PremiumHomepage from '../components/PremiumHomepage'
import Seo from '../components/Seo'
import { useCmsPage } from '../services/cms'
import { useSiteContent } from '../hooks/useSiteContent'
import { organization, website } from '../utils/schema'

function StablePageShell() {
  return <div className="min-h-screen bg-[#0A0A0A]" />
}

export default function Home() {
  const { content } = useCmsPage('home')
  const { isHydrated } = useSiteContent()
  const seo = content.seo || {}

  useEffect(() => {
    const activeElement = document.activeElement
    const isEditable = activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement || activeElement?.isContentEditable

    if (isEditable) activeElement.blur()

    const assetsToPreload = [
      '/assets/logos/icon-editz.jpg',
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?w=800&auto=format&fit=crop&q=80',
    ]
    assetsToPreload.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  return (
    <div className="relative min-h-screen bg-[#0A0A0A]">
      <Seo 
        title={seo.title || 'Icon Editz - Premium Video Editing & Motion Graphics'} 
        description={seo.description || 'Premium video editing, motion graphics, and creative storytelling by Icon Editz. We bring your vision to life.'} 
        canonical={seo.canonical || 'https://iconeditz.com/'}
        schema={[organization, website]}
      />
      {!isHydrated ? (
        <StablePageShell />
      ) : (
        <motion.div
          key="home-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <PremiumHomepage />
        </motion.div>
      )}
    </div>
  )
}
