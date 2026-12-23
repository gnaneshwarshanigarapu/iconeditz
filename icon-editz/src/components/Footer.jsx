import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from 'react-icons/fa6'
import { request } from '../utils/api'
import { useCmsSingleton } from '../services/cms'
import { trackMetaLead } from '../lib/metaPixel'
import { trackGA4GenerateLead } from '../lib/ga4'

const socialIcons = {
  youtube: FaYoutube,
  instagram: FaInstagram,
  facebook: FaFacebookF,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
}

export default function Footer() {
  const content = useCmsSingleton('footer', {
    brandName: 'ICON EDITZ',
    description: 'Premium video editing, motion graphics, and creative digital asset presets for creators and brands.',
    quickLinks: [],
    socialLinks: {
      instagram: 'https://instagram.com/icon._editz',
      youtube: 'https://youtube.com/@iconeditz143',
    },
    contactName: 'Icon Editz Studio',
    contactAddress: 'Telangana, India',
    contactEmail: 'shanigarapugnaneshwar@gmail.com',
  })

  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')

  const quickLinksList =
    content.quickLinks && content.quickLinks.length > 0
      ? content.quickLinks
      : [
          { label: 'Home', url: '/' },
          { label: 'About', url: '/about' },
          { label: 'Services', url: '/services' },
          { label: 'Projects', url: '/projects' },
          { label: 'Store', url: '/store' },
          { label: 'Hire From Us', url: '/hire' },
        ]

  const subscribe = async (event) => {
    event.preventDefault()
    setNotice('')
    try {
      const res = await request('/api/newsletter', { method: 'POST', body: { email }, token: null })
      const eventId = res?.eventId || undefined
      trackMetaLead({ content_name: 'Newsletter Subscription' }, eventId)
      trackGA4GenerateLead({ lead_type: 'Newsletter Subscription' })
      setEmail('')
      setNotice('Subscribed successfully.')
    } catch (error) {
      setNotice(error.message || 'Subscription failed.')
    }
  }

  return (
    <footer className="border-t border-[#27312D] bg-[#080E0C] text-[#FFFFFF]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand info */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full border border-[#27312D] overflow-hidden flex items-center justify-center">
              <img
                src={content.logo || "/assets/logos/icon-editz.jpg"}
                alt={content.brandName || 'ICON EDITZ'}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-sm font-bold tracking-wider text-[#FFFFFF] uppercase">
              {content.brandName || 'ICON EDITZ'}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#B3BDB8] max-w-xs font-normal">
            {content.description}
          </p>

          {/* Social buttons */}
          <div className="flex gap-2.5 pt-2">
            {Object.entries(content.socialLinks || {})
              .filter(([, url]) => Boolean(url))
              .map(([name, url]) => {
                const Icon = socialIcons[name] || FaInstagram
                return (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-9 w-9 place-items-center rounded-full border border-[#27312D] bg-[#111A16] text-[#B3BDB8] transition-colors hover:border-[#8B45F7] hover:text-[#C4A5FF]"
                  >
                    <Icon className="text-xs" />
                  </a>
                )
              })}
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#FFFFFF] uppercase tracking-wider">Navigation</h3>
          <div className="space-y-2">
            {quickLinksList.map((link) => (
              <Link key={link.label} to={link.url} className="block text-xs text-[#B3BDB8] hover:text-[#C4A5FF] transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Contact info */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#FFFFFF] uppercase tracking-wider">Studio Contact</h3>
          <div className="space-y-2 text-xs text-[#B3BDB8]">
            <p className="text-[#FFFFFF] font-medium">{content.contactName}</p>
            <p>{content.contactAddress}</p>
            <a href={`mailto:${content.contactEmail}`} className="block text-[#A879FF] hover:text-[#C4A5FF] hover:underline">
              {content.contactEmail}
            </a>
          </div>
        </div>

        {/* Newsletter */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#FFFFFF] uppercase tracking-wider">
            {content.newsletterTitle || 'Preset Drops & Updates'}
          </h3>
          <p className="text-xs text-[#B3BDB8] leading-relaxed">
            {content.newsletterDescription || 'Subscribe for free video editing presets, LUT giveaways, and tutorial releases.'}
          </p>
          <form onSubmit={subscribe} className="flex gap-2 pt-1">
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={content.newsletterInputPlaceholder || 'Your email address'}
              className="min-w-0 flex-1 rounded-full border border-[#27312D] bg-[#111A16] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#8B45F7] placeholder:text-[#73807A]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#8B45F7] hover:bg-[#C4A5FF] hover:text-[#080E0C] px-5 py-2.5 text-xs font-bold text-[#FFFFFF] shadow-md transition-colors"
            >
              {content.newsletterButtonText || 'Join'}
            </button>
          </form>
          {notice && <p className="text-[11px] text-[#A879FF]">{notice}</p>}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-[#27312D] px-6 py-6 text-[11px] text-[#73807A] sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>{(content.copyrightText || '© {year} Icon Editz. All rights reserved.').replace('{year}', new Date().getFullYear())}</p>
        <div className="flex gap-4">
          <Link to="/privacy" className="hover:text-[#FFFFFF] transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-[#FFFFFF] transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  )
}
