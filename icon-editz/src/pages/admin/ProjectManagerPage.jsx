import React, { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Save, X, Video, Info, Eye } from 'lucide-react'
import { request } from '../../utils/api'
import { resolveVideoUrl, resolveMediaUrl } from '../../utils/media'

const defaultVideoSettings = {
  autoplay: false,
  muted: true,
  loop: false,
  controls: true,
}

const blankProject = {
  title: '',
  description: '',
  category: 'Motion Graphics',
  videoUrl: '',
  thumbnail: '',
  image_url: '',
  project_url: '',
  tags: '',
  status: 'published',
  sort_order: 0,
  videoSettings: { ...defaultVideoSettings },
}

const categories = [
  '3D Lyric Videos',
  'Motion Graphics',
  'Wedding Videos',
  'Birthday Videos',
  'YouTube Content',
  'Instagram Reels',
  'Commercial Ads',
  'Other',
]

export default function ProjectManagerPage() {
  const client = useQueryClient()
  const [draft, setDraft] = useState(null)

  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: ['project-manager'],
    queryFn: async () => (await request('/api/cms?collection=projects')).data || [],
  })

  const save = useMutation({
    mutationFn: (item) => request('/api/cms', { method: 'PUT', body: { collection: 'projects', item } }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['project-manager'] })
      client.invalidateQueries({ queryKey: ['cms'] })
      setDraft(null)
    },
  })

  const remove = useMutation({
    mutationFn: (id) => request('/api/cms', { method: 'DELETE', body: { collection: 'projects', id } }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['project-manager'] })
      client.invalidateQueries({ queryKey: ['cms'] })
    },
  })

  const handleEdit = (project) => {
    setDraft({
      ...project,
      videoSettings: {
        ...defaultVideoSettings,
        ...(project.videoSettings || {}),
      },
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : (project.tags || ''),
    })
  }

  if (isLoading) return <p className="text-text-muted">Loading projects...</p>
  if (error) return <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">{error.message}</p>

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[.04] p-5">
        <div>
          <h2 className="text-2xl font-bold text-white">Project Manager</h2>
          <p className="mt-1 text-sm text-text-muted">
            Manage portfolio projects & configure individual video playback settings for Our Works.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDraft({ ...blankProject })}
          className="admin-button-primary"
        >
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </header>

      <div className="space-y-3">
        {projects.map((project) => {
          const vs = { ...defaultVideoSettings, ...(project.videoSettings || {}) }
          return (
            <div
              key={project.id || project.title}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[.04] p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{project.title}</span>
                  <span className="rounded-full bg-violet-500/20 border border-violet-400/30 px-2.5 py-0.5 text-[10px] font-bold text-violet-300 uppercase">
                    {project.category || 'Portfolio'}
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  Status: <span className="text-white font-medium">{project.status || 'published'}</span> · Order: {project.sort_order ?? 0}
                </p>
                <div className="flex items-center gap-3 text-[11px] text-white/50 pt-1">
                  <span>Autoplay: <strong className={vs.autoplay ? 'text-emerald-400' : 'text-white/40'}>{vs.autoplay ? 'ON' : 'OFF'}</strong></span>
                  <span>Muted: <strong className={vs.muted ? 'text-emerald-400' : 'text-white/40'}>{vs.muted ? 'ON' : 'OFF'}</strong></span>
                  <span>Loop: <strong className={vs.loop ? 'text-emerald-400' : 'text-white/40'}>{vs.loop ? 'ON' : 'OFF'}</strong></span>
                  <span>Controls: <strong className={vs.controls ? 'text-emerald-400' : 'text-white/40'}>{vs.controls ? 'ON' : 'OFF'}</strong></span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(project)}
                  className="admin-button-secondary"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm(`Delete ${project.title}?`) && remove.mutate(project.id)}
                  className="admin-button-secondary text-red-200 hover:border-red-500/40"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            </div>
          )
        })}

        {projects.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-white/[.04] p-8 text-sm text-text-muted">
            No projects found. Click "Add Project" above to create one.
          </p>
        )}
      </div>

      {draft && (
        <ProjectForm
          project={draft}
          onChange={setDraft}
          onClose={() => setDraft(null)}
          onSave={() => {
            const formatted = {
              ...draft,
              tags: typeof draft.tags === 'string'
                ? draft.tags.split(',').map((s) => s.trim()).filter(Boolean)
                : draft.tags,
            }
            save.mutate(formatted)
          }}
          saving={save.isPending}
          error={save.error}
        />
      )}
    </div>
  )
}

function ProjectForm({ project, onChange, onClose, onSave, saving, error }) {
  const set = (key, value) => onChange({ ...project, [key]: value })

  const vs = {
    ...defaultVideoSettings,
    ...(project.videoSettings || {}),
  }

  const setVs = (settingKey, val) => {
    const updatedVs = { ...vs, [settingKey]: val }

    // Autoplay Rule: If Autoplay is turned ON, force Muted to true
    if (settingKey === 'autoplay' && val === true) {
      updatedVs.muted = true
    }

    onChange({ ...project, videoSettings: updatedVs })
  }

  const resolvedVideo = resolveVideoUrl(project.videoUrl || project.video)
  const resolvedPoster = resolveMediaUrl(project.thumbnail || project.image_url)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 backdrop-blur-md">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave()
        }}
        className="mx-auto mt-6 max-w-3xl space-y-6 rounded-3xl border border-purple-400/30 bg-[#120a1f] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-violet-500/20 text-violet-300">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {project.id ? 'Edit Project' : 'Add New Project'}
              </h3>
              <p className="text-xs text-white/50">Configure project details and video playback settings</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-white/60 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-white/80 sm:col-span-2">
            Title
            <input
              type="text"
              required
              value={project.title || ''}
              onChange={(e) => set('title', e.target.value)}
              className="admin-input mt-1.5"
              placeholder="e.g. 3D Lyrics Video #1"
            />
          </label>

          <label className="block text-sm text-white/80">
            Category
            <select
              value={project.category || 'Motion Graphics'}
              onChange={(e) => set('category', e.target.value)}
              className="admin-input mt-1.5"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>

          <label className="block text-sm text-white/80">
            Status
            <select
              value={project.status || 'published'}
              onChange={(e) => set('status', e.target.value)}
              className="admin-input mt-1.5"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>

          <label className="block text-sm text-white/80 sm:col-span-2">
            Description
            <textarea
              rows={3}
              value={project.description || ''}
              onChange={(e) => set('description', e.target.value)}
              className="admin-input mt-1.5 min-h-20"
              placeholder="Brief project description..."
            />
          </label>

          <label className="block text-sm text-white/80">
            Video URL
            <input
              type="text"
              value={project.videoUrl || project.video || ''}
              onChange={(e) => set('videoUrl', e.target.value)}
              className="admin-input mt-1.5 font-mono text-xs"
              placeholder="https://... or /assets/videos/..."
            />
          </label>

          <label className="block text-sm text-white/80">
            Thumbnail / Poster URL
            <input
              type="text"
              value={project.thumbnail || project.image_url || ''}
              onChange={(e) => set('thumbnail', e.target.value)}
              className="admin-input mt-1.5 font-mono text-xs"
              placeholder="/assets/images/og-icon-editz.png"
            />
          </label>

          <label className="block text-sm text-white/80">
            Tags (comma separated)
            <input
              type="text"
              value={project.tags || ''}
              onChange={(e) => set('tags', e.target.value)}
              className="admin-input mt-1.5"
              placeholder="3D Lyrics, Typography, Sync"
            />
          </label>

          <label className="block text-sm text-white/80">
            Sort Order
            <input
              type="number"
              value={project.sort_order ?? 0}
              onChange={(e) => set('sort_order', Number(e.target.value) || 0)}
              className="admin-input mt-1.5"
            />
          </label>
        </div>

        {/* Video Playback Settings Section */}
        <div className="rounded-2xl border border-violet-500/30 bg-violet-950/20 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Video className="h-4 w-4 text-violet-400" /> Video Playback Settings
            </h4>
            <span className="text-[11px] text-violet-300 font-medium">Controls behavior on Our Works page</span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {/* Autoplay */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-white/10 bg-black/20 cursor-pointer hover:border-violet-500/40 transition">
              <input
                type="checkbox"
                checked={vs.autoplay}
                onChange={(e) => setVs('autoplay', e.target.checked)}
                className="h-4 w-4 rounded border-white/20 text-violet-500 focus:ring-violet-500"
              />
              <span className="text-xs font-semibold text-white">Autoplay</span>
            </label>

            {/* Muted */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-white/10 bg-black/20 cursor-pointer hover:border-violet-500/40 transition">
              <input
                type="checkbox"
                checked={vs.muted}
                onChange={(e) => {
                  // Prevent turning muted off if Autoplay is ON
                  if (vs.autoplay && !e.target.checked) return
                  setVs('muted', e.target.checked)
                }}
                disabled={vs.autoplay}
                className="h-4 w-4 rounded border-white/20 text-violet-500 focus:ring-violet-500 disabled:opacity-50"
              />
              <span className="text-xs font-semibold text-white">Muted</span>
            </label>

            {/* Loop */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-white/10 bg-black/20 cursor-pointer hover:border-violet-500/40 transition">
              <input
                type="checkbox"
                checked={vs.loop}
                onChange={(e) => setVs('loop', e.target.checked)}
                className="h-4 w-4 rounded border-white/20 text-violet-500 focus:ring-violet-500"
              />
              <span className="text-xs font-semibold text-white">Loop</span>
            </label>

            {/* Controls */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-white/10 bg-black/20 cursor-pointer hover:border-violet-500/40 transition">
              <input
                type="checkbox"
                checked={vs.controls}
                onChange={(e) => setVs('controls', e.target.checked)}
                className="h-4 w-4 rounded border-white/20 text-violet-500 focus:ring-violet-500"
              />
              <span className="text-xs font-semibold text-white">Show Controls</span>
            </label>
          </div>

          {vs.autoplay && (
            <div className="flex items-center gap-2 text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
              <Info className="h-4 w-4 shrink-0 text-amber-400" />
              <span>Autoplay videos must be muted in most browsers. Muted is automatically enforced.</span>
            </div>
          )}

          {/* Admin Live Video Preview */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-1.5 text-xs text-white/70">
              <Eye className="h-3.5 w-3.5 text-violet-400" />
              <span>Live Admin Preview:</span>
            </div>
            <div className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-black">
              {resolvedVideo ? (
                <video
                  key={`${resolvedVideo}-${vs.autoplay}-${vs.muted}-${vs.loop}-${vs.controls}`}
                  src={resolvedVideo}
                  poster={resolvedPoster}
                  autoPlay={vs.autoplay}
                  muted={vs.muted}
                  loop={vs.loop}
                  controls={vs.controls}
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-xs text-white/40 gap-1">
                  <Video className="h-8 w-8 text-white/20" />
                  <span>Enter a valid Video URL above to preview playback</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-200">{error.message}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="admin-button-secondary">
            Cancel
          </button>
          <button disabled={saving} className="admin-button-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Project...' : 'Save Project'}
          </button>
        </div>
      </form>
    </div>
  )
}
