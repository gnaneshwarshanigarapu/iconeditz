import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Clapperboard, Lightbulb, MessageCircle, Palette, Play, Sparkles, Wand2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSiteContent } from '../hooks/useSiteContent'

const icons = [Sparkles, Play, Wand2, Clapperboard, Palette, Lightbulb]
const visible = (items = []) => items.filter((entry) => entry.visible && entry.status !== 'draft')
const Section = ({ label, title, children }) => <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"><div className="mb-10 max-w-2xl"><p className="text-sm uppercase tracking-[.36em] text-primary">{label}</p><h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{title}</h2></div>{children}</section>

const defaultServicesData = {
  hero: {
    label: 'Services & Pricing',
    heading: 'High-Impact Video Editing & Motion Graphics',
    description: 'We turn raw footage into cinematic storytelling. From viral short-form reels to high-budget brand films, we deliver visuals that demand attention.',
    primaryCta: 'Book Us',
    primaryHref: '/hire',
    secondaryCta: 'View Projects',
    secondaryHref: '/projects',
    visible: true,
  },
  services: [
    {
      id: 'video-editing',
      title: 'Video Editing',
      description: 'Cinematic cutting, pacing, sound design, and color grading for reels, YouTube, and brand campaigns.',
      features: ['Multi-cam editing', 'Sound design & mixing', 'Color grading'],
      delivery: '24-48 hours',
      bestFor: 'Creators & Brands',
      price: 'Starting at $150',
      visible: true,
    },
    {
      id: 'motion-graphics',
      title: 'Motion Graphics',
      description: 'Animated titles, lower thirds, logo reveals, and custom visual systems engineered for impact.',
      features: ['Custom 2D/3D animation', 'Kinetic typography', 'Brand overlays'],
      delivery: '2-4 business days',
      bestFor: 'Agencies & Marketers',
      price: 'Starting at $250',
      visible: true,
    },
    {
      id: '3d-lyric-video',
      title: '3D Lyric Videos',
      description: 'Immersive 3D environments, kinetic lyrics, and synced audio visualizers for music releases.',
      features: ['Blender/C4D scenes', 'Audio reactive elements', '4K master export'],
      delivery: '3-5 business days',
      bestFor: 'Musicians & Labels',
      price: 'Starting at $400',
      visible: true,
    },
  ],
  process: [
    { id: 'p-1', title: 'Briefing & Vision', description: 'We analyze your raw assets, reference videos, and brand guidelines.', visible: true },
    { id: 'p-2', title: 'Rough Cut & Pacing', description: 'First structural draft focusing on rhythm, narrative flow, and audio sync.', visible: true },
    { id: 'p-3', title: 'VFX & Color Grade', description: 'Adding motion graphics, sound design, transitions, and cinematic color.', visible: true },
    { id: 'p-4', title: 'Client Feedback', description: 'Reviewing draft revisions together to ensure 100% satisfaction.', visible: true },
    { id: 'p-5', title: 'Final 4K Delivery', description: 'Full resolution export delivered in all required aspect ratios (16:9, 9:16).', visible: true },
  ],
  features: [
    { id: 'f-1', title: 'Lightning Fast Delivery', description: 'Quick turnarounds without sacrificing visual quality or precision.', visible: true },
    { id: 'f-2', title: '4K Export & Raw Files', description: 'Crystal clear master files optimized for YouTube, Instagram, and TikTok.', visible: true },
    { id: 'f-3', title: 'Unlimited Revisions', description: 'We keep refining until your video matches your exact vision.', visible: true },
    { id: 'f-4', title: 'Dedicated Support', description: 'Direct 1-on-1 communication via Discord, WhatsApp, or email.', visible: true },
  ],
  industries: [
    { id: 'i-1', title: 'E-Commerce & Brands', visible: true },
    { id: 'i-2', title: 'Music & Entertainment', visible: true },
    { id: 'i-3', title: 'Content Creators & YouTubers', visible: true },
    { id: 'i-4', title: 'Corporate & Real Estate', visible: true },
    { id: 'i-5', title: 'Web3 & Tech Startups', visible: true },
  ],
  software: [
    { id: 's-1', title: 'Adobe Premiere Pro', description: 'Timeline Pacing', percentage: 98, visible: true },
    { id: 's-2', title: 'After Effects', description: 'VFX & Motion Graphics', percentage: 95, visible: true },
    { id: 's-3', title: 'Blender & Cinema 4D', description: '3D Animations', percentage: 88, visible: true },
    { id: 's-4', title: 'DaVinci Resolve', description: 'Color Grading', percentage: 92, visible: true },
  ],
  packages: [
    {
      id: 'pack-1',
      title: 'Creator Essential',
      description: 'Ideal for short-form reels, TikToks, and social clips needing quick polish.',
      price: '$299 / mo',
      features: ['4 Short Reels / month', 'Subtitles & Motion Titles', '24h Delivery', '1 Revision Round'],
      visible: true,
    },
    {
      id: 'pack-2',
      title: 'Pro Brand',
      description: 'Complete video editing & motion graphics suite for growing businesses.',
      price: '$799 / mo',
      features: ['10 Reels + 2 YouTube Edits', 'Custom Sound Design & FX', 'Cinematic Color Grading', 'Dedicated Editor'],
      visible: true,
    },
  ],
  faq: [
    {
      id: 'q-1',
      title: 'What is your typical turnaround time?',
      description: 'Short-form reels and videos take 24–48 hours. Long-form edits and 3D lyric videos take 3–5 business days.',
      visible: true,
    },
    {
      id: 'q-2',
      title: 'How do I send my raw footage?',
      description: 'You can upload your files to Google Drive, Dropbox, Frame.io, or WeTransfer and share the link with us.',
      visible: true,
    },
  ],
  cta: {
    heading: 'Ready to elevate your visual content?',
    description: 'Let us turn your ideas into compelling videos that engage viewers and boost conversions.',
    primaryCta: 'Book a Call / Hire Us',
    primaryHref: '/hire',
    secondaryCta: 'Explore Store',
    secondaryHref: '/products',
    visible: true,
  },
}

export default function Services() {
  const { content } = useSiteContent()
  const storedPage = content.servicesPage || {}

  const hero = { ...defaultServicesData.hero, ...(storedPage.hero || {}) }
  const cta = { ...defaultServicesData.cta, ...(storedPage.cta || {}) }

  const servicesList = (storedPage.services && storedPage.services.length > 0) ? storedPage.services : defaultServicesData.services
  const processList = (storedPage.process && storedPage.process.length > 0) ? storedPage.process : defaultServicesData.process
  const featuresList = (storedPage.features && storedPage.features.length > 0) ? storedPage.features : defaultServicesData.features
  const industriesList = (storedPage.industries && storedPage.industries.length > 0) ? storedPage.industries : defaultServicesData.industries
  const softwareList = (storedPage.software && storedPage.software.length > 0) ? storedPage.software : defaultServicesData.software
  const packagesList = (storedPage.packages && storedPage.packages.length > 0) ? storedPage.packages : defaultServicesData.packages
  const faqList = (storedPage.faq && storedPage.faq.length > 0) ? storedPage.faq : defaultServicesData.faq

  const [faq, setFaq] = useState(null)
  const [testimonial, setTestimonial] = useState(0)
  const testimonials = visible(storedPage.testimonials || [])

  return (
    <main className="relative overflow-hidden pb-12 pt-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(157,92,255,.25),transparent_30%),radial-gradient(circle_at_90%_35%,rgba(179,136,255,.16),transparent_24%)]" />

      {hero.visible && hero.status !== 'draft' && (
        <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/20 via-[#0d0718]/90 to-white/5 p-8 shadow-[0_30px_90px_rgba(0,0,0,.35)] backdrop-blur-xl sm:p-14">
            <p className="text-sm uppercase tracking-[.38em] text-primary">{hero.label}</p>
            <h1 className="text-gradient mt-5 max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">{hero.heading}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-text-muted sm:text-lg">{hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to={hero.primaryHref || "/hire"} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-light px-6 py-3 font-semibold text-white shadow-lg shadow-primary/30 hover:scale-105 transition-all">
                <MessageCircle className="h-4 w-4" />{hero.primaryCta || "Book Us"}
              </Link>
              <Link to={hero.secondaryHref || "/projects"} className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10 transition-all">
                {hero.secondaryCta || "View Projects"}<ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </section>
      )}

      <Section label="What I do" title="Creative built for attention and impact">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible(servicesList).map((service, index) => {
            const Icon = icons[index % icons.length]
            return (
              <motion.article key={service.id || index} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .03 }} className="group rounded-[1.5rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-primary/40">
                <div className="inline-flex rounded-2xl border border-primary/20 bg-primary/10 p-3 text-primary"><Icon className="h-5 w-5" /></div>
                <h3 className="mt-5 text-xl font-semibold text-white">{service.title}</h3>
                <p className="mt-3 text-sm leading-7 text-text-muted">{service.description}</p>
                <ul className="mt-5 space-y-2 text-sm text-text-muted">
                  {(service.features || []).map((feature) => (
                    <li key={feature} className="flex gap-2"><Check className="h-4 w-4 text-primary" />{feature}</li>
                  ))}
                </ul>
                <div className="mt-5 grid gap-2 text-xs text-text-muted">
                  <p><span className="font-semibold text-primary">Delivery:</span> {service.delivery || 'Custom timeline'}</p>
                  <p><span className="font-semibold text-primary">Best for:</span> {service.bestFor || 'Brands and creators'}</p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary">{service.price}</span>
                  <Link to="/hire" className="rounded-full border border-primary/30 bg-primary/10 px-5 py-2 text-sm font-bold text-white transition hover:bg-primary hover:border-primary">Hire Me</Link>
                </div>
              </motion.article>
            )
          })}
        </div>
      </Section>

      <Section label="My process" title="A clear path from idea to delivery">
        <div className="grid gap-4 md:grid-cols-5">
          {visible(processList).map((step, index) => (
            <div key={step.id || index} className="relative rounded-2xl border border-white/10 bg-white/5 p-5">
              <span className="text-sm font-semibold text-primary">0{index + 1}</span>
              <h3 className="mt-4 font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-muted">{step.description}</p>
              {index < processList.length - 1 && <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 text-primary md:block" />}
            </div>
          ))}
        </div>
      </Section>

      <Section label="Why Icon Editz" title="A premium experience, without the agency overhead">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible(featuresList).map((feature, index) => (
            <div key={feature.id || index} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <Sparkles className="h-5 w-5 text-primary" />
              <h3 className="mt-4 font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm text-text-muted">{feature.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section label="Industries" title="Creative for every kind of story">
        <div className="flex flex-wrap gap-3">
          {visible(industriesList).map((industry, index) => (
            <span key={industry.id || index} className="rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-white">
              {industry.title}
            </span>
          ))}
        </div>
      </Section>

      <Section label="Software expertise" title="The tools behind the polish">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible(softwareList).map((tool, index) => (
            <div key={tool.id || index} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between">
                <Palette className="h-6 w-6 text-primary" />
                <span className="text-primary text-xs font-semibold">{tool.description}</span>
              </div>
              <h3 className="mt-5 font-semibold text-white">{tool.title}</h3>
              <div className="mt-4 h-2 rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-light" style={{ width: `${tool.percentage}%` }} />
              </div>
              <p className="mt-2 text-sm text-text-muted">{tool.percentage}% experience</p>
            </div>
          ))}
        </div>
      </Section>

      <Section label="Service packages" title="Choose the level of creative support you need">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {visible(packagesList).map((pack, index) => (
            <article key={pack.id || index} className="rounded-[1.5rem] border border-primary/20 bg-gradient-to-b from-primary/10 to-white/5 p-6">
              <h3 className="text-xl font-semibold text-white">{pack.title}</h3>
              <p className="mt-2 text-sm text-text-muted">{pack.description}</p>
              <p className="mt-5 text-2xl font-semibold text-primary">{pack.price}</p>
              <ul className="mt-6 space-y-3 text-sm text-text-muted">
                {(pack.features || []).map((feature) => (
                  <li key={feature} className="flex gap-2"><Check className="h-4 w-4 text-primary" />{feature}</li>
                ))}
              </ul>
              <Link to="/hire" className="mt-7 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover">Get Started</Link>
            </article>
          ))}
        </div>
      </Section>

      <Section label="FAQ" title="Helpful answers before we begin">
        <div className="mx-auto max-w-3xl space-y-3">
          {visible(faqList).map((entry, index) => (
            <div key={entry.id || index} className="rounded-2xl border border-white/10 bg-white/5">
              <button onClick={() => setFaq(faq === index ? null : index)} className="flex w-full items-center justify-between px-6 py-5 text-left font-semibold text-white">
                {entry.title}
                <ChevronDown className={`h-5 w-5 text-primary transition ${faq === index ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {faq === index && (
                  <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-6 pb-5 text-sm leading-7 text-text-muted">
                    {entry.description}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </Section>

      {testimonials.length > 0 && (
        <Section label="Client notes" title="Trusted creative partnerships">
          <div className="mx-auto max-w-3xl rounded-[1.8rem] border border-white/10 bg-white/5 p-8 text-center">
            <div className="text-primary">{'★'.repeat(testimonials[testimonial].rating || 5)}</div>
            <p className="mt-5 text-lg leading-8 text-text-muted">“{testimonials[testimonial].review}”</p>
            <p className="mt-6 font-semibold text-white">{testimonials[testimonial].title}</p>
            <p className="text-sm text-text-muted">{testimonials[testimonial].description}</p>
            <div className="mt-6 flex justify-center gap-2">
              {testimonials.map((entry, index) => (
                <button key={entry.id || index} onClick={() => setTestimonial(index)} aria-label={`View testimonial ${index + 1}`} className={`h-2.5 w-2.5 rounded-full ${index === testimonial ? 'bg-primary' : 'bg-white/20'}`} />
              ))}
            </div>
          </div>
        </Section>
      )}

      {cta.visible && cta.status !== 'draft' && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] border border-primary/20 bg-gradient-to-r from-primary/25 via-white/5 to-primary/10 p-8 sm:p-12">
            <h2 className="text-3xl font-semibold text-white sm:text-4xl">{cta.heading}</h2>
            <p className="mt-4 max-w-2xl text-text-muted">{cta.description}</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link to={cta.primaryHref || "/hire"} className="rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-hover transition-colors">{cta.primaryCta || "Get Started"}</Link>
              <Link to={cta.secondaryHref || "/products"} className="rounded-full border border-primary/30 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10 transition-colors">{cta.secondaryCta || "Explore Store"}</Link>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
