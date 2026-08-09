import { useMemo } from 'react'
import { api } from './api'
import { useCMS } from '../hooks/useCMS'
import { canonicalPage, canonicalSection, databasePageName } from '../constants/cms'

export const getCms = async ({ page, section, slug } = {}) => {
  const params = new URLSearchParams()
  if (page) params.set('page', page)
  if (section) params.set('section', section)
  if (slug) params.set('slug', slug)
  return (await api.get(`/api/cms?${params}`)).data ?? {}
}

// One browser CMS boundary for both public reads and authorized admin work.
// The API, rather than the browser client, performs every CMS mutation.
export const getPageContent = async (page, { admin = false } = {}) => {
  const canonical = canonicalPage(page)
  const query = new URLSearchParams({ page: canonical })
  if (admin) query.set('admin', 'true')
  return (await api.get(`/api/cms?${query}`)).data ?? []
}

export const getSectionContent = async (page, section, options) => {
  const rows = await getPageContent(page, options)
  return rows.find((row) => canonicalSection(row.content_key || row.section) === canonicalSection(section)) || null
}

export const savePageContent = async ({ page, section, content, status = 'published', isVisible = true, sortOrder = 0, contentType = 'json' }) =>
  (await api.put('/api/cms', { action: 'upsert-page-content', page: canonicalPage(page), section: canonicalSection(section), content, status, isVisible, sortOrder, contentType })).data

export const updateSection = savePageContent
export const deleteSection = async (page, section) => api.delete('/api/cms', { body: { action: 'delete-page-content', page: canonicalPage(page), section: canonicalSection(section) } })
export const setSectionVisibility = async (page, section, isVisible) => api.patch('/api/cms', { action: 'set-section-visibility', page: canonicalPage(page), section: canonicalSection(section), isVisible })
export const updateSectionOrder = async (page, section, sortOrder) => api.patch('/api/cms', { action: 'set-section-order', page: canonicalPage(page), section: canonicalSection(section), sortOrder })

const normalizeCmsContent = (value) => {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return value
    }
  }
  return value ?? {}
}

export const rowsToSections = (rows) => (Array.isArray(rows) ? rows : []).reduce((sections, row) => {
  const key = canonicalSection(row.content_key || row.section)
  const content = normalizeCmsContent(row.content)
  const normalized = { ...content, visible: row.is_visible ?? content.visible ?? true, _meta: { sortOrder: row.sort_order ?? 0, updatedAt: row.updated_at, section: key } }
  // Canonical key is the source of truth; legacy key preserves existing component compatibility.
  sections[key] = normalized
  sections[row.section] = normalized
  return sections
}, {})

export const useCmsPage = (page) => {
  const query = useCMS({ page: databasePageName(page) })
  const content = useMemo(() => rowsToSections(query.data), [query.data])
  return {
    content,
    loading: query.isLoading,
    hasLoading: query.isLoading,
    isReady: !query.isLoading && !query.isError,
    hasError: Boolean(query.error),
    error: query.error,
    refetch: query.refetch,
  }
}

export const useCmsSingleton = (section, fallback = {}) => {
  const query = useCMS({ section })
  const data = query.data || {}
  return useMemo(() => ({ ...fallback, ...normalizeCmsContent(data) }), [data, fallback])
}
