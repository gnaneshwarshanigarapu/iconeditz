import React, { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { GripVertical, Save, Trash2, Plus, Code, CheckCircle2, AlertCircle } from 'lucide-react'
import { supabase } from '../../utils/supabase'
import DatabaseSetupNotice from './DatabaseSetupNotice'

const SECTION_ALIASES = {
  'Story': ['Story', 'About', 'who-i-am'],
  'About': ['About', 'Story', 'who-i-am'],
  'Instagram Community': ['Instagram Community', 'Instagram', 'Social', 'community'],
  'Instagram': ['Instagram', 'Instagram Community', 'Social'],
  'Services': ['Services', 'Featured Services', 'homeServices'],
  'Featured Services': ['Featured Services', 'Services', 'homeServices'],
  'Projects': ['Projects', 'Featured Projects', 'Portfolio'],
  'Featured Projects': ['Featured Projects', 'Projects', 'Portfolio'],
  'Portfolio': ['Portfolio', 'Projects', 'Featured Projects'],
  'Pricing': ['Pricing', 'Packages'],
  'Packages': ['Packages', 'Pricing'],
  'Tools': ['Tools', 'Software', 'skills'],
  'Stats': ['Stats', 'metrics'],
  'Skills': ['Skills', 'capabilities'],
}

const findMatchingSectionRow = (rows, activeSection) => {
  if (!Array.isArray(rows) || rows.length === 0) return null
  // 1. Exact string match
  const direct = rows.find((r) => r.section === activeSection)
  if (direct) return direct

  // 2. Alias string match
  const aliases = SECTION_ALIASES[activeSection] || []
  for (const alias of aliases) {
    const matched = rows.find((r) => r.section === alias)
    if (matched) return matched
  }

  // 3. Normalized case-insensitive match
  const lowerActive = activeSection.toLowerCase().replace(/[^a-z0-9]/g, '')
  return (
    rows.find((r) => (r.section || '').toLowerCase().replace(/[^a-z0-9]/g, '') === lowerActive) || null
  )
}

const sectionSchema = z.object({
  eyebrow: z.string().max(1000).optional(),
  heading: z.string().max(2000).optional(),
  title: z.string().max(2000).optional(),
  subtitle: z.string().max(2000).optional(),
  description: z.string().max(10000).optional(),
  primaryCta: z.string().max(500).optional(),
  primaryHref: z.string().max(2000).optional(),
  secondaryCta: z.string().max(500).optional(),
  secondaryHref: z.string().max(2000).optional(),
  primaryLabel: z.string().max(500).optional(),
  primaryUrl: z.string().max(2000).optional(),
  secondaryLabel: z.string().max(500).optional(),
  secondaryUrl: z.string().max(2000).optional(),
  imageUrl: z.string().max(5000).optional(),
  videoUrl: z.string().max(5000).optional(),
  thumbnail: z.string().max(5000).optional(),
  status: z.enum(['draft', 'published']),
  sortOrder: z.coerce.number().int().min(0),
})

const emptySection = {
  eyebrow: '',
  heading: '',
  title: '',
  subtitle: '',
  description: '',
  primaryCta: '',
  primaryHref: '',
  secondaryCta: '',
  secondaryHref: '',
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
  imageUrl: '',
  videoUrl: '',
  thumbnail: '',
  status: 'published',
  sortOrder: 0,
}

const normalizeSectionContent = (value) => {
  if (value == null) return {}
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return { rawValue: value }
    }
  }
  if (Array.isArray(value)) return { items: value }
  if (typeof value !== 'object') return {}
  return value
}

const buildFormDefaults = (row, sectionName, availableSections) => {
  const normalized = normalizeSectionContent(row?.content)
  const resolvedSortOrder = row?.sort_order ?? normalized.sortOrder ?? availableSections.indexOf(sectionName)
  const resolvedStatus = row?.status || normalized.status || 'published'

  return {
    ...emptySection,
    ...normalized,
    eyebrow: normalized.eyebrow || normalized.subtitle || normalized.label || '',
    heading: normalized.heading || normalized.title || normalized.name || normalized.label || '',
    title: normalized.title || normalized.heading || normalized.name || '',
    subtitle: normalized.subtitle || normalized.eyebrow || '',
    description: normalized.description || normalized.bio || normalized.profileBio || normalized.text || '',
    primaryCta: normalized.primaryCta || normalized.primaryLabel || normalized.buttonText || '',
    primaryHref: normalized.primaryHref || normalized.primaryUrl || normalized.buttonUrl || '',
    secondaryCta: normalized.secondaryCta || normalized.secondaryLabel || '',
    secondaryHref: normalized.secondaryHref || normalized.secondaryUrl || '',
    primaryLabel: normalized.primaryLabel || normalized.primaryCta || normalized.buttonText || '',
    primaryUrl: normalized.primaryUrl || normalized.primaryHref || normalized.buttonUrl || '',
    secondaryLabel: normalized.secondaryLabel || normalized.secondaryCta || '',
    secondaryUrl: normalized.secondaryUrl || normalized.secondaryHref || '',
    imageUrl: normalized.imageUrl || normalized.thumbnail || normalized.image || normalized.poster || normalized.profileImage || '',
    videoUrl: normalized.videoUrl || normalized.showreelUrl || '',
    thumbnail: normalized.thumbnail || normalized.imageUrl || normalized.image || normalized.poster || '',
    status: resolvedStatus,
    sortOrder: resolvedSortOrder,
  }
}

export default function VisualPageCms({ page, sections }) {
  const [active, setActive] = useState(sections[0])
  const [rawJsonText, setRawJsonText] = useState('')
  const [jsonError, setJsonError] = useState(null)
  const [showJsonEditor, setShowJsonEditor] = useState(false)
  const queryClient = useQueryClient()

  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ['page-content', page],
    queryFn: async () => {
      const { data, error: requestError } = await supabase
        .from('page_content')
        .select('id,section,content,updated_at,status,sort_order')
        .eq('page', page)
      if (requestError) throw requestError
      return data || []
    },
  })

  const selectedSection = useMemo(() => findMatchingSectionRow(rows, active), [rows, active])
  const currentContent = useMemo(() => normalizeSectionContent(selectedSection?.content), [selectedSection?.content])
  const defaults = useMemo(() => buildFormDefaults(selectedSection, active, sections), [selectedSection, active, sections])

  const form = useForm({ resolver: zodResolver(sectionSchema), defaultValues: defaults })

  useEffect(() => {
    form.reset(defaults)
    setRawJsonText(JSON.stringify(currentContent, null, 2))
    setJsonError(null)
  }, [defaults, currentContent, form])

  const mutation = useMutation({
    mutationFn: async (values) => {
      // Safe Deep Merge preserving existing unmapped properties (e.g. handle, bio, profileBio, items)
      let finalContent = { ...currentContent, ...values }

      if (showJsonEditor && rawJsonText) {
        try {
          const parsed = JSON.parse(rawJsonText)
          finalContent = { ...finalContent, ...parsed }
        } catch (err) {
          throw new Error(`Invalid JSON syntax in advanced editor: ${err.message}`)
        }
      } else if (rawJsonText) {
        try {
          const parsed = JSON.parse(rawJsonText)
          if (Array.isArray(parsed.items)) {
            finalContent.items = parsed.items
          }
        } catch {}
      }

      const targetSectionKey = selectedSection?.section || active
      const targetStatus = values.status || 'published'
      const targetSort = values.sortOrder ?? 0

      const { error: requestError } = await supabase
        .from('page_content')
        .upsert(
          {
            page,
            section: targetSectionKey,
            content: finalContent,
            status: targetStatus,
            sort_order: targetSort,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'page,section' }
        )
      if (requestError) throw requestError
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page-content', page] })
      queryClient.invalidateQueries({ queryKey: ['page-content'] })
      queryClient.invalidateQueries({ queryKey: ['cms'] })
    },
  })

  const remove = useMutation({
    mutationFn: async () => {
      const targetSectionKey = selectedSection?.section || active
      const { error: requestError } = await supabase.from('page_content').delete().eq('page', page).eq('section', targetSectionKey)
      if (requestError) throw requestError
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page-content', page] })
      queryClient.invalidateQueries({ queryKey: ['page-content'] })
      queryClient.invalidateQueries({ queryKey: ['cms'] })
      form.reset(emptySection)
    },
  })

  const handleItemUpdate = (itemIndex, field, value) => {
    if (!Array.isArray(currentContent.items)) return
    const newItems = [...currentContent.items]
    if (typeof newItems[itemIndex] === 'object' && newItems[itemIndex] !== null) {
      newItems[itemIndex] = { ...newItems[itemIndex], [field]: value }
    } else {
      newItems[itemIndex] = value
    }
    const updated = { ...currentContent, items: newItems }
    setRawJsonText(JSON.stringify(updated, null, 2))
  }

  const handleAddItem = () => {
    const newItems = Array.isArray(currentContent.items) ? [...currentContent.items] : []
    const sampleItem = newItems.length > 0 && typeof newItems[0] === 'object'
      ? Object.fromEntries(Object.keys(newItems[0]).map(k => [k, k === 'id' ? `item-${Date.now()}` : '']))
      : { id: `item-${Date.now()}`, title: 'New Item', description: '' }
    newItems.push(sampleItem)
    const updated = { ...currentContent, items: newItems }
    setRawJsonText(JSON.stringify(updated, null, 2))
  }

  const handleRemoveItem = (index) => {
    if (!Array.isArray(currentContent.items)) return
    const newItems = currentContent.items.filter((_, i) => i !== index)
    const updated = { ...currentContent, items: newItems }
    setRawJsonText(JSON.stringify(updated, null, 2))
  }

  if (isLoading) return <div className="animate-pulse rounded-2xl bg-white/5 p-16 text-text-muted">Loading editor...</div>
  if (error) return <DatabaseSetupNotice error={error} onRetry={() => queryClient.invalidateQueries({ queryKey: ['page-content', page] })} />

  return (
    <div className="grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)]">
      {/* Sidebar Sections Selector */}
      <aside className="rounded-2xl border border-white/10 bg-white/[.04] p-3 space-y-1">
        <p className="px-3 py-2 text-xs font-bold uppercase tracking-widest text-purple-400">{page}</p>
        {sections.map((section, index) => {
          const row = findMatchingSectionRow(rows, section)
          const isPopulated = Boolean(row && row.content && Object.keys(row.content).length > 0)
          const isPublished = row?.status === 'published'

          return (
            <button
              key={section}
              onClick={() => setActive(section)}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${
                active === section
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md'
                  : 'text-text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <GripVertical className="h-4 w-4 opacity-40" />
              <span className="truncate flex-1">{section}</span>
              {isPopulated ? (
                <span className={`h-2 w-2 rounded-full ${isPublished ? 'bg-emerald-400' : 'bg-amber-400'}`} title={isPublished ? 'Published' : 'Draft'} />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-white/20" title="Empty" />
              )}
            </button>
          )
        })}
      </aside>

      {/* Main Section Form */}
      <section className="rounded-2xl border border-white/10 bg-white/[.04] p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400">Section Editor</span>
              {selectedSection && (
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase border ${
                  selectedSection.status === 'published' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}>
                  {selectedSection.status || 'published'}
                </span>
              )}
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white flex items-center gap-3">
              <span>{active}</span>
              {selectedSection?.section && selectedSection.section !== active && (
                <span className="text-xs font-normal text-text-muted">
                  (DB Key: <code className="text-purple-300 font-mono">{selectedSection.section}</code>)
                </span>
              )}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setShowJsonEditor(!showJsonEditor)} className="admin-button-secondary">
              <Code className="h-4 w-4" />
              {showJsonEditor ? 'Form View' : 'Advanced JSON'}
            </button>
            <button type="button" onClick={() => remove.mutate()} className="admin-button-secondary text-red-200">
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
            <button form="section-form" className="admin-button-primary" disabled={mutation.isPending}>
              <Save className="h-4 w-4" />
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        <form id="section-form" onSubmit={form.handleSubmit((values) => mutation.mutate(values))} className="space-y-6">
          {/* Core Content Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Eyebrow / Subtitle</span>
              <input type="text" {...form.register('eyebrow')} className="admin-input" placeholder="e.g. JOIN THE COMMUNITY" />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Heading / Title</span>
              <input type="text" {...form.register('heading')} className="admin-input" placeholder="e.g. Follow Icon Editz on Instagram" />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-white/80">Description / Story</span>
            <textarea {...form.register('description')} rows={4} className="admin-input" placeholder="Enter section body copy or description..." />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Primary Button Label</span>
              <input type="text" {...form.register('primaryLabel')} className="admin-input" placeholder="e.g. Follow on Instagram" />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Primary Button URL</span>
              <input type="text" {...form.register('primaryUrl')} className="admin-input" placeholder="https://..." />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Secondary Button Label</span>
              <input type="text" {...form.register('secondaryLabel')} className="admin-input" placeholder="e.g. Join Telegram" />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Secondary Button URL</span>
              <input type="text" {...form.register('secondaryUrl')} className="admin-input" placeholder="https://..." />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Image URL / Thumbnail / Poster</span>
              <input type="text" {...form.register('imageUrl')} className="admin-input" placeholder="/assets/... or https://..." />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Video URL</span>
              <input type="text" {...form.register('videoUrl')} className="admin-input" placeholder="https://..." />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-white/10">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Publish Status</span>
              <select {...form.register('status')} className="admin-input">
                <option value="published">Published (Visible to public)</option>
                <option value="draft">Draft (Hidden from public)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-white/80">Sort Order</span>
              <input type="number" {...form.register('sortOrder')} className="admin-input" />
            </label>
          </div>

          {/* Structured Items List Editor (Cards, Services, Packages, FAQ, Testimonials, Badges, Software, etc.) */}
          {Array.isArray(currentContent.items) && (
            <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Section Items ({currentContent.items.length})</h3>
                  <p className="text-xs text-text-muted">Edit individual cards, list items, features, or options below.</p>
                </div>
                <button type="button" onClick={handleAddItem} className="admin-button-secondary text-xs">
                  <Plus className="h-4 w-4" /> Add Item
                </button>
              </div>

              <div className="space-y-4">
                {currentContent.items.map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-white/[.02] p-4 relative space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-300 uppercase">Item #{idx + 1}: {item.title || item.name || item.question || item.skill || ''}</span>
                      <button type="button" onClick={() => handleRemoveItem(idx)} className="text-red-400 hover:text-red-300 p-1 text-xs">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {typeof item === 'object' && item !== null ? (
                      <div className="grid gap-3 sm:grid-cols-2 text-xs">
                        {Object.entries(item).map(([k, v]) => (
                          <label key={k} className="block space-y-1">
                            <span className="text-text-muted capitalize">{k}</span>
                            {typeof v === 'boolean' ? (
                              <input
                                type="checkbox"
                                checked={Boolean(v)}
                                onChange={(e) => handleItemUpdate(idx, k, e.target.checked)}
                                className="block mt-1"
                              />
                            ) : Array.isArray(v) ? (
                              <input
                                type="text"
                                value={v.join(', ')}
                                onChange={(e) => handleItemUpdate(idx, k, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                                className="admin-input text-xs"
                              />
                            ) : (
                              <input
                                type="text"
                                value={String(v ?? '')}
                                onChange={(e) => handleItemUpdate(idx, k, e.target.value)}
                                className="admin-input text-xs"
                              />
                            )}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={String(item)}
                        onChange={(e) => handleItemUpdate(idx, null, e.target.value)}
                        className="admin-input text-xs"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Advanced Raw JSON Editor */}
          {showJsonEditor && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4 space-y-2">
              <label className="block text-sm font-semibold text-purple-300">Advanced JSON Content Payload</label>
              <textarea
                value={rawJsonText}
                onChange={(e) => {
                  setRawJsonText(e.target.value)
                  try {
                    JSON.parse(e.target.value)
                    setJsonError(null)
                  } catch (err) {
                    setJsonError(`JSON Syntax Error: ${err.message}`)
                  }
                }}
                className="font-mono text-xs admin-input min-h-48 text-emerald-400 bg-black/60"
              />
              {jsonError && <p className="text-xs text-red-400 font-mono">{jsonError}</p>}
            </div>
          )}
        </form>
      </section>
    </div>
  )
}
