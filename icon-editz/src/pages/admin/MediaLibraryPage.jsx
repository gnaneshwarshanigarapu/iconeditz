import React, { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  FiUploadCloud,
  FiSearch,
  FiFilter,
  FiTrash2,
  FiCopy,
  FiCheck,
  FiImage,
  FiVideo,
  FiFileText,
  FiFolder,
  FiExternalLink,
  FiCheckSquare,
  FiSquare,
  FiPlay,
  FiRefreshCw,
  FiAlertTriangle,
} from 'react-icons/fi'
import ConfirmDialog from '../../components/admin/ConfirmDialog'

function getMediaType(item) {
  if (item.type) return item.type
  const str = String(item.name || item.url || '').toLowerCase()
  const mime = String(item.mimeType || item.content_type || '').toLowerCase()

  if (mime.startsWith('video/') || /\.(mp4|webm|mov|mkv|ogg|avi|mpeg|mpg|3gp)$/i.test(str)) {
    return 'video'
  }
  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(str)) {
    return 'image'
  }
  if (mime.includes('pdf') || mime.includes('zip') || /\.(pdf|zip|rar|7z)$/i.test(str)) {
    return 'document'
  }
  return 'other'
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return ''
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export default function MediaLibraryPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedItems, setSelectedItems] = useState(new Set())
  const [copiedUrl, setCopiedUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [previewItem, setPreviewItem] = useState(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  // Fetch items from /api/uploads
  const { data: rawMediaItems = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['mediaLibraryFilesFull'],
    queryFn: async () => {
      const res = await fetch('/api/uploads')
      if (!res.ok) {
        throw new Error(`Media fetch failed with HTTP ${res.status}`)
      }
      const json = await res.json()
      if (!json.success) {
        throw new Error(json.message || 'Failed to load media library')
      }
      return json.data || []
    },
    staleTime: 30_000,
  })

  const mediaItems = useMemo(() => {
    return (rawMediaItems || []).map((item) => ({
      ...item,
      normalizedType: getMediaType(item),
    }))
  }, [rawMediaItems])

  const counts = useMemo(() => {
    return {
      all: mediaItems.length,
      image: mediaItems.filter((i) => i.normalizedType === 'image').length,
      video: mediaItems.filter((i) => i.normalizedType === 'video').length,
      document: mediaItems.filter((i) => i.normalizedType === 'document').length,
    }
  }, [mediaItems])

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    setUploading(true)
    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        const isVid = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name)
        formData.append('folder', isVid ? 'uploads/videos' : 'uploads')
        await fetch('/api/uploads', { method: 'POST', body: formData })
      }
      await refetch()
    } catch (err) {
      alert(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const copyToClipboard = (url, e) => {
    if (e) e.stopPropagation()
    navigator.clipboard.writeText(url)
    setCopiedUrl(url)
    setTimeout(() => setCopiedUrl(''), 2000)
  }

  const toggleSelectItem = (key, e) => {
    if (e) e.stopPropagation()
    const next = new Set(selectedItems)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setSelectedItems(next)
  }

  const handleBulkDelete = async () => {
    try {
      for (const key of Array.from(selectedItems)) {
        await fetch('/api/uploads', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key }),
        })
      }
      setSelectedItems(new Set())
      setDeleteModalOpen(false)
      refetch()
    } catch (err) {
      alert(`Delete error: ${err.message}`)
    }
  }

  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      const name = (item.name || '').toLowerCase()
      const url = (item.url || '').toLowerCase()
      const q = search.toLowerCase().trim()
      const matchesSearch = !q || name.includes(q) || url.includes(q)

      if (!matchesSearch) return false
      if (activeTab === 'image') return item.normalizedType === 'image'
      if (activeTab === 'video') return item.normalizedType === 'video'
      if (activeTab === 'document') return item.normalizedType === 'document'
      return true
    })
  }, [mediaItems, activeTab, search])

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#120c24]/80 p-5 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B4DFF]/20 text-[#8B4DFF] border border-[#8B4DFF]/30">
            <FiFolder className="text-xl" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Media Asset Library</h2>
            <p className="text-xs text-text-muted">Cloudflare R2 & Supabase Storage file assets ({counts.all} total)</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <FiRefreshCw className={isLoading ? 'animate-spin text-[#8B4DFF]' : ''} />
            <span>Refresh</span>
          </button>

          {selectedItems.size > 0 && (
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/20 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-300 hover:bg-red-500/30 transition-all"
            >
              <FiTrash2 /> Delete Selected ({selectedItems.size})
            </button>
          )}

          <label className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/25 hover:bg-primary-hover hover:scale-[1.02] cursor-pointer transition-all">
            <FiUploadCloud className="text-base" />
            <span>{uploading ? 'Uploading...' : 'Upload Files'}</span>
            <input type="file" multiple onChange={handleFileUpload} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>

      {/* Error Alert */}
      {isError && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FiAlertTriangle className="text-xl text-red-400 shrink-0" />
            <div>
              <p className="font-bold text-sm text-white">Unable to load media library</p>
              <p className="text-xs text-red-300/80">{error?.message || 'Failed to fetch storage items'}</p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-bold text-white shadow transition-all shrink-0"
          >
            <FiRefreshCw />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#120c24]/80 p-4 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All Files (${counts.all})` },
            { id: 'image', label: `Images (${counts.image})` },
            { id: 'video', label: `Videos (${counts.video})` },
            { id: 'document', label: `ZIP / PDF (${counts.document})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-white/5 text-text-muted hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs w-full">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search assets by filename or URL..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.05] pl-10 pr-4 py-2 text-xs text-white placeholder:text-text-muted outline-none focus:border-primary/50"
          />
        </div>
      </div>

      {/* Media Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      ) : !isError && filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#120c24]/80 p-12 text-center shadow-xl">
          <FiVideo className="mx-auto text-5xl text-white/20 mb-3" />
          <h3 className="text-base font-bold text-white">No Assets Found</h3>
          <p className="text-xs text-text-muted mt-1">
            {activeTab === 'video'
              ? 'No video assets found matching your search.'
              : 'Upload images, videos or documents to populate your media storage.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredItems.map((item) => {
            const isSelected = selectedItems.has(item.key)
            const type = item.normalizedType

            return (
              <div
                key={item.key || item.url}
                onClick={() => setPreviewItem(item)}
                className={`group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl border p-2 shadow-lg transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-primary bg-primary/20 ring-2 ring-primary/50'
                    : 'border-white/10 bg-[#120c24]/90 hover:border-white/30 hover:scale-[1.02]'
                }`}
              >
                {/* Media Preview Container */}
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-black/40">
                  {type === 'image' ? (
                    <img src={item.url} alt={item.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  ) : type === 'video' ? (
                    <div className="relative h-full w-full flex items-center justify-center bg-black/80">
                      <video
                        src={item.url}
                        preload="metadata"
                        muted
                        playsInline
                        className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 group-hover:bg-black/10 transition-all">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/80 text-white shadow-lg backdrop-blur-md group-hover:scale-110 transition-transform">
                          <FiPlay className="ml-0.5 text-lg" />
                        </div>
                        <span className="mt-1 text-[9px] font-bold text-white/90 truncate max-w-[90%] px-1 bg-black/60 rounded px-1.5 py-0.5">
                          {item.name}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-2 text-center">
                      <FiFileText className="text-3xl text-amber-400 mb-1" />
                      <span className="text-[10px] text-text-muted truncate max-w-full px-1 font-mono">{item.name}</span>
                    </div>
                  )}

                  {/* Size Badge */}
                  {item.size > 0 && (
                    <span className="absolute bottom-2 left-2 z-10 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-mono text-white/80 backdrop-blur-md">
                      {formatBytes(item.size)}
                    </span>
                  )}
                </div>

                {/* Selection Checkbox */}
                <button
                  type="button"
                  onClick={(e) => toggleSelectItem(item.key, e)}
                  className="absolute top-3 left-3 z-20 text-white drop-shadow-md"
                >
                  {isSelected ? (
                    <FiCheckSquare className="text-xl text-primary fill-primary/30" />
                  ) : (
                    <FiSquare className="text-xl text-white/70 hover:text-white" />
                  )}
                </button>

                {/* Copy URL & External Link Action Buttons */}
                <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/80 text-white hover:text-cyan-400 shadow-md backdrop-blur-md"
                    title="Open in new tab"
                  >
                    <FiExternalLink />
                  </a>
                  <button
                    type="button"
                    onClick={(e) => copyToClipboard(item.url, e)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/80 text-white hover:text-emerald-400 shadow-md backdrop-blur-md"
                    title="Copy Public URL"
                  >
                    {copiedUrl === item.url ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Asset Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white truncate max-w-lg">{previewItem.name}</h3>
                <p className="text-xs text-text-muted mt-0.5">
                  {previewItem.storageProvider || 'Supabase Storage'} {previewItem.size ? `• ${formatBytes(previewItem.size)}` : ''}
                </p>
              </div>
              <button onClick={() => setPreviewItem(null)} className="text-text-muted hover:text-white text-xl p-1">
                ✕
              </button>
            </div>

            <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-black/80 border border-white/10">
              {previewItem.normalizedType === 'image' ? (
                <img src={previewItem.url} alt={previewItem.name} className="h-full w-full object-contain" />
              ) : previewItem.normalizedType === 'video' ? (
                <video src={previewItem.url} controls preload="auto" className="h-full w-full object-contain" />
              ) : (
                <div className="text-center p-8">
                  <FiFileText className="mx-auto text-5xl text-amber-400 mb-2" />
                  <p className="text-xs text-text-muted">Document / ZIP Archive</p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 rounded-xl bg-white/[0.03] p-3 text-xs font-mono text-text-muted border border-white/5">
              <div className="flex items-center justify-between">
                <span>Public Asset URL:</span>
                <button
                  onClick={(e) => copyToClipboard(previewItem.url, e)}
                  className="flex items-center gap-1 text-primary hover:underline font-bold"
                >
                  <FiCopy /> {copiedUrl === previewItem.url ? 'Copied to Clipboard!' : 'Copy Link'}
                </button>
              </div>
              <span className="truncate text-emerald-400 bg-black/40 p-2 rounded border border-white/5">{previewItem.url}</span>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteModalOpen}
        title="Delete Storage Objects"
        message={`Are you sure you want to delete ${selectedItems.size} selected file(s) from storage?`}
        confirmText="Delete Files"
        onConfirm={handleBulkDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  )
}
