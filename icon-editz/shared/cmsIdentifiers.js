// Shared by browser and API code. These canonical IDs deliberately coexist
// with legacy database display names; no production rows need renaming.
export const CMS_PAGES = { HOME: 'home', ABOUT: 'about', SERVICES: 'services', PROJECTS: 'projects', STORE: 'store', HIRE: 'hire' }
export const CMS_SECTIONS = { HERO: 'hero', SHOWREEL: 'showreel', SERVICES: 'services', PROJECTS: 'projects', INSTAGRAM: 'instagram', TOOLS: 'tools', TESTIMONIALS: 'testimonials', FAQ: 'faq', CTA: 'cta', SEO: 'seo', ABOUT: 'about', STORY: 'story', SKILLS: 'skills', STATS: 'stats', PORTFOLIO: 'portfolio', CONTACT: 'contact', FOOTER: 'footer', NAVBAR: 'navbar' }

const pageAliases = { home: ['Homepage', 'Home'], about: ['About Page', 'About'], services: ['Services Page', 'Services'], projects: ['Projects Page', 'Projects'], store: ['Store Page', 'Store'], hire: ['Hire From Us Page', 'Hire From Us', 'Contact'] }
const sectionAliases = { hero: ['Hero'], showreel: ['Showreel'], services: ['Services', 'Featured Services'], projects: ['Projects', 'Featured Projects'], instagram: ['Instagram Community', 'Instagram', 'Social'], tools: ['Tools', 'Software'], testimonials: ['Testimonials'], faq: ['FAQ'], cta: ['CTA'], seo: ['SEO'], about: ['About'], story: ['Story'], skills: ['Skills'], stats: ['Stats'], portfolio: ['Portfolio'], contact: ['Contact'], footer: ['Footer'], navbar: ['Navbar'], pricing: ['Pricing', 'Packages'], process: ['Process'] }

export const normalizeCmsId = (value = '') => String(value).trim().toLowerCase().replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const canonicalFrom = (value, aliases) => Object.keys(aliases).find((key) => [key, ...aliases[key]].some((alias) => normalizeCmsId(alias) === normalizeCmsId(value))) || normalizeCmsId(value)
export const canonicalPage = (page) => canonicalFrom(page, pageAliases)
export const canonicalSection = (section) => canonicalFrom(section, sectionAliases)
export const databasePageName = (page) => pageAliases[canonicalPage(page)]?.[0] || page
export const databaseSectionName = (section) => sectionAliases[canonicalSection(section)]?.[0] || section
