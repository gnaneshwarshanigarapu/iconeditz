import { canonicalPage, canonicalSection } from './cms'

const text = (path, label, placeholder = '') => ({ path, label, type: 'text', placeholder })
const area = (path, label, placeholder = '') => ({ path, label, type: 'textarea', placeholder })
const url = (path, label, placeholder = 'https://...') => ({ path, label, type: 'url', placeholder })
const image = (path, label) => ({ path, label, type: 'image', placeholder: 'https://... or /assets/...' })
const video = (path, label) => ({ path, label, type: 'video', placeholder: 'https://... or /assets/...' })
const number = (path, label) => ({ path, label, type: 'number' })
const select = (path, label, options = []) => ({ path, label, type: 'select', options })
const collection = (path, label, itemLabel, fields) => ({ path, label, type: 'collection', itemLabel, fields })

const itemFields = {
  skill: [text('skill', 'Skill name', 'e.g. Adobe Premiere Pro'), number('level', 'Proficiency (%)')],
  stat: [text('value', 'Value', 'e.g. 120+'), text('label', 'Label', 'e.g. Projects completed')],
  service: [text('title', 'Service title'), area('description', 'Description'), text('features', 'Features (comma-separated)'), text('delivery', 'Delivery'), text('bestFor', 'Best for'), text('price', 'Price')],
  package: [text('title', 'Package title'), area('description', 'Description'), text('price', 'Price'), text('features', 'Features (comma-separated)')],
  faq: [text('question', 'Question'), area('answer', 'Answer')],
  serviceFaq: [text('title', 'Question'), area('description', 'Answer')],
  testimonial: [text('name', 'Name'), text('company', 'Company / role'), area('review', 'Quote'), number('rating', 'Rating')],
  serviceTestimonial: [text('title', 'Name'), text('description', 'Company / role'), area('review', 'Quote'), number('rating', 'Rating')],
  tool: [text('name', 'Tool name'), area('description', 'Description'), number('percentage', 'Proficiency (%)')],
  card: [text('type', 'Type', 'e.g. REEL'), text('title', 'Title'), area('description', 'Description'), image('image', 'Image URL'), url('videoUrl', 'Video URL'), url('link', 'Card link'), number('sortOrder', 'Sort order')],
  contact: [text('title', 'Card title'), area('description', 'Card description'), text('icon', 'Icon name')],
  portfolioItem: [
    text('title', 'Project title', 'e.g. 3D Lyric Video #1'),
    text('category', 'Category', 'e.g. 3D Lyric Videos, Reels, Color Grading'),
    area('description', 'Description'),
    image('thumbnailUrl', 'Thumbnail / Image URL'),
    video('videoUrl', 'Video URL'),
    select('aspectRatio', 'Aspect Ratio', [
      { label: 'Auto (Preserve natural ratio)', value: 'auto' },
      { label: '16:9 Landscape', value: '16:9' },
      { label: '9:16 Portrait', value: '9:16' },
      { label: '1:1 Square', value: '1:1' },
    ]),
    select('fitMode', 'Media Fit Mode', [
      { label: 'Contain (Show full video, no cropping)', value: 'contain' },
      { label: 'Cover (Fill container)', value: 'cover' },
    ]),
    text('client', 'Client / Creator name'),
    text('date', 'Project Date', 'e.g. 2026'),
    url('projectLink', 'Project link / URL'),
    { path: 'featured', label: 'Featured project', type: 'boolean' },
    { path: 'visible', label: 'Visible on public page', type: 'boolean' },
    { path: 'autoplay', label: 'Video Autoplay (ON/OFF)', type: 'boolean' },
    { path: 'showControls', label: 'Show Video Controls (ON/OFF)', type: 'boolean' },
    number('sortOrder', 'Sort order'),
  ],
}

export const CMS_SECTION_SCHEMAS = {
  home: {
    navbar: { title: 'Navigation', fields: [text('brandName', 'Brand name'), image('logo', 'Logo URL'), collection('items', 'Navigation links', 'Link', [text('label', 'Label'), text('href', 'URL / route')])] },
    hero: { title: 'Home Hero', fields: [text('eyebrow', 'Eyebrow', 'e.g. PREMIUM CREATIVE STUDIO'), text('heading', 'Heading'), text('subtitle', 'Subtitle'), area('description', 'Description'), text('primaryLabel', 'Primary button text'), url('primaryUrl', 'Primary button URL'), text('secondaryLabel', 'Secondary button text'), url('secondaryUrl', 'Secondary button URL')] },
    showreel: {
      title: 'Showreel',
      fields: [
        text('eyebrow', 'Section eyebrow'),
        text('heading', 'Section heading'),
        area('sectionDescription', 'Section description'),
        text('title', 'Showreel title'),
        area('description', 'Showreel description'),
        url('videoUrl', 'Video URL'),
        image('thumbnail', 'Poster image URL'),
        text('buttonText', 'Button text'),
        text('buttonUrl', 'Button URL / route'),
        select('aspectRatio', 'Aspect Ratio', [
          { label: 'Auto (Preserve natural ratio)', value: 'auto' },
          { label: '16:9 Landscape', value: '16:9' },
          { label: '9:16 Portrait', value: '9:16' },
          { label: '1:1 Square', value: '1:1' },
        ]),
        select('fitMode', 'Media Fit Mode', [
          { label: 'Contain (Show full video, no cropping)', value: 'contain' },
          { label: 'Cover (Fill container)', value: 'cover' },
        ]),
        { path: 'videoSettings.autoplay', label: 'Autoplay (starts automatically)', type: 'boolean' },
        { path: 'videoSettings.muted', label: 'Muted (silent audio)', type: 'boolean' },
        { path: 'videoSettings.loop', label: 'Loop (repeats continuously)', type: 'boolean' },
        { path: 'videoSettings.controls', label: 'Show Controls', type: 'boolean' },
      ],
    },
    services: { title: 'Featured Services', fields: [text('label', 'Section eyebrow'), text('heading', 'Section heading'), area('description', 'Section description'), text('buttonText', 'Button text'), text('buttonUrl', 'Button URL / route'), { path: 'buttonVisible', label: 'Show button', type: 'boolean' }] },
    projects: { title: 'Featured Projects', fields: [text('eyebrow', 'Section eyebrow'), text('heading', 'Section heading'), area('description', 'Section description'), collection('items', 'Featured Projects', 'Project', itemFields.portfolioItem)] },
    instagram: { title: 'Instagram Community', fields: [text('eyebrow', 'Eyebrow', 'e.g. JOIN THE COMMUNITY'), text('heading', 'Heading'), area('description', 'Description'), text('primaryLabel', 'Instagram button text'), url('primaryUrl', 'Instagram button URL'), text('secondaryLabel', 'Telegram button text'), url('secondaryUrl', 'Telegram button URL'), text('profile.username', 'Instagram username', 'e.g. icon._editz'), text('profile.displayName', 'Profile display name'), image('profile.profileImage', 'Profile image URL'), text('profile.followers', 'Followers'), text('profile.following', 'Following'), text('profile.bio', 'Bio'), text('profile.secondaryBio', 'Secondary bio'), url('profile.url', 'Profile URL'), text('profile.buttonText', 'Follow button text'), url('profile.buttonUrl', 'Follow button URL'), collection('cards', 'Instagram content cards', 'Card', itemFields.card)] },
    tools: { title: 'Tools & Software', fields: [text('eyebrow', 'Section eyebrow'), text('heading', 'Section heading'), area('description', 'Section description'), collection('items', 'Tools', 'Tool', itemFields.tool)] },
    testimonials: { title: 'Testimonials', fields: [text('eyebrow', 'Section eyebrow'), text('heading', 'Section heading'), area('description', 'Section description'), collection('items', 'Testimonials', 'Testimonial', itemFields.testimonial)] },
    faq: { title: 'FAQ', fields: [text('eyebrow', 'Section eyebrow'), text('heading', 'Section heading'), area('description', 'Section description'), collection('items', 'Questions', 'Question', itemFields.faq)] },
    cta: { title: 'Call to Action', fields: [text('eyebrow', 'Eyebrow'), text('title', 'Heading'), area('description', 'Description'), text('primaryButtonText', 'Primary button text'), text('primaryButtonLink', 'Primary button URL / route'), text('secondaryButtonText', 'Secondary button text'), text('secondaryButtonLink', 'Secondary button URL / route')] },
    seo: { title: 'Home SEO', fields: [text('title', 'Meta title'), area('description', 'Meta description'), url('canonical', 'Canonical URL')] },
  },
  about: {
    hero: { title: 'About Hero', fields: [text('eyebrow', 'Eyebrow', 'e.g. STUDIO STORY & PHILOSOPHY'), text('heading', 'Heading')] },
    story: { title: 'Brand Story', fields: [text('heading', 'Story heading', 'e.g. Crafting Visual Stories That Stand Out'), area('description', 'Story description'), area('eyebrow', 'Mission statement', 'e.g. Our mission is simple...')] },
    skills: { title: 'Creative Skills', fields: [text('heading', 'Skills heading'), collection('items', 'Skills', 'Skill', itemFields.skill)] },
    stats: { title: 'Studio Statistics', fields: [collection('items', 'Statistics', 'Statistic', itemFields.stat)] },
    tools: { title: 'Tools & Software', fields: [text('heading', 'Section heading'), area('description', 'Section description'), collection('items', 'Tools', 'Tool', itemFields.tool)] },
    seo: { title: 'About SEO', fields: [text('title', 'Meta title'), area('description', 'Meta description'), url('canonical', 'Canonical URL')] },
  },
  services: {
    hero: { title: 'Services Hero', fields: [text('label', 'Eyebrow'), text('heading', 'Heading'), area('description', 'Description'), text('primaryCta', 'Primary button text'), text('primaryHref', 'Primary button URL / route'), text('secondaryCta', 'Secondary button text'), text('secondaryHref', 'Secondary button URL / route')] },
    services: { title: 'Services', fields: [collection('items', 'Service cards', 'Service', itemFields.service)] },
    process: { title: 'Service Process', fields: [collection('items', 'Process steps', 'Step', [text('title', 'Step title'), area('description', 'Description')])] },
    features: { title: 'Service Benefits', fields: [collection('items', 'Benefit cards', 'Benefit', [text('title', 'Title'), area('description', 'Description')])] },
    industries: { title: 'Industries', fields: [collection('items', 'Industries', 'Industry', [text('title', 'Industry name')])] },
    tools: { title: 'Software Expertise', fields: [collection('items', 'Software tools', 'Tool', [text('title', 'Tool name'), text('description', 'Specialty'), number('percentage', 'Proficiency (%)')])] },
    pricing: { title: 'Service Packages', fields: [collection('items', 'Packages', 'Package', itemFields.package)] },
    faq: { title: 'Services FAQ', fields: [collection('items', 'Questions', 'Question', itemFields.serviceFaq)] },
    testimonials: { title: 'Client Notes', fields: [collection('items', 'Testimonials', 'Testimonial', itemFields.serviceTestimonial)] },
    cta: { title: 'Services CTA', fields: [text('heading', 'Heading'), area('description', 'Description'), text('primaryCta', 'Primary button text'), text('primaryHref', 'Primary button URL / route'), text('secondaryCta', 'Secondary button text'), text('secondaryHref', 'Secondary button URL / route')] },
    seo: { title: 'Services SEO', fields: [text('title', 'Meta title'), area('description', 'Meta description'), url('canonical', 'Canonical URL')] },
  },
  projects: {
    hero: {
      title: 'Projects Hero',
      fields: [
        text('eyebrow', 'Eyebrow', 'e.g. OUR PORTFOLIO'),
        text('heading', 'Heading', 'e.g. Featured Projects'),
        area('description', 'Description', 'e.g. Browse our latest video editing...'),
      ],
    },
    portfolio: {
      title: 'Portfolio Showcase',
      fields: [
        text('subtitle', 'Section Subtitle', 'e.g. PORTFOLIO'),
        text('title', 'Section Title', 'e.g. Featured Work'),
        area('description', 'Section Description', 'e.g. Explore recent motion graphics...'),
        collection('items', 'Portfolio Projects', 'Project', itemFields.portfolioItem),
      ],
    },
    projects: {
      title: 'Portfolio Showcase',
      fields: [
        text('subtitle', 'Section Subtitle', 'e.g. PORTFOLIO'),
        text('title', 'Section Title', 'e.g. Featured Work'),
        area('description', 'Section Description', 'e.g. Explore recent motion graphics...'),
        collection('items', 'Portfolio Projects', 'Project', itemFields.portfolioItem),
      ],
    },
    cta: {
      title: 'Call to Action',
      fields: [
        text('eyebrow', 'Eyebrow'),
        text('title', 'Heading'),
        area('description', 'Description'),
        text('primaryButtonText', 'Primary button text'),
        text('primaryButtonLink', 'Primary button URL / route'),
      ],
    },
    seo: {
      title: 'Projects SEO',
      fields: [
        text('title', 'Meta title'),
        area('description', 'Meta description'),
        url('canonical', 'Canonical URL'),
      ],
    },
  },
  store: { hero: { title: 'Store Hero', fields: [text('heading', 'Store heading'), area('description', 'Store description')] }, seo: { title: 'Store SEO', fields: [text('title', 'Meta title'), area('description', 'Meta description'), url('canonical', 'Canonical URL')] } },
  hire: { hero: { title: 'Hire Hero', fields: [text('eyebrow', 'Eyebrow'), text('heading', 'Heading'), area('description', 'Description'), text('profileName', 'Mockup profile name')] }, contact: { title: 'Contact Cards', fields: [collection('cards', 'Contact cards', 'Card', [text('title', 'Card text')])] }, form: { title: 'Enquiry Form Content', fields: [text('clientNameLabel', 'Client name label'), text('emailLabel', 'Email label'), text('phoneLabel', 'Phone label'), text('companyLabel', 'Company label'), text('projectTypeLabel', 'Project type label'), text('budgetLabel', 'Budget label'), text('budgetPlaceholder', 'Budget placeholder'), text('deadlineLabel', 'Deadline label'), text('locationLabel', 'Location label'), text('serviceLabel', 'Service label'), text('servicePlaceholder', 'Service placeholder'), text('messageLabel', 'Message label'), text('referenceLinkLabel', 'Reference link label'), text('uploadFilesLabel', 'Upload files label'), text('preferredContactLabel', 'Preferred contact label'), text('submitLabel', 'Submit button text'), text('successMessage', 'Success message'), text('errorMessage', 'Error message')] }, seo: { title: 'Hire SEO', fields: [text('title', 'Meta title'), area('description', 'Meta description'), url('canonical', 'Canonical URL')] } },
}

export const getCmsSectionSchema = (page, section) =>
  CMS_SECTION_SCHEMAS[canonicalPage(page)]?.[canonicalSection(section)] || {
    title: `${section} content`,
    fields: [],
  }
