import React, { useState, useRef } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp, Upload, Image as ImageIcon, Video as VideoIcon, X, Eye, EyeOff, Play, Pause } from 'lucide-react'
import MediaPickerModal from './MediaPickerModal'
import { resolveMediaUrl, resolveVideoUrl } from '../../utils/media'

const getValue = (object, path) => path.split('.').reduce((value, key) => value?.[key], object)

const fieldLabel = (field) => <span className="text-xs font-semibold text-white/80">{field.label}</span>

function MediaFieldInput({ field, value = '', onChange }) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const isVideoField = field.type === 'video' || field.path.toLowerCase().includes('video')

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'uploads')

      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) throw new Error('Upload failed')
      const json = await res.json()
      if (json.data?.url) {
        onChange(json.data.url)
      }
    } catch (err) {
      alert(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const resolved = isVideoField ? resolveVideoUrl(value) : resolveMediaUrl(value)

  return (
    <div className="space-y-2">
      {fieldLabel(field)}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="admin-input flex-1 text-xs"
          placeholder={field.placeholder || (isVideoField ? 'https://... or /assets/...' : 'https://... or /assets/...')}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept={isVideoField ? 'video/*' : 'image/*'}
          className="hidden"
          onChange={handleFileUpload}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="admin-button-secondary text-xs px-3 py-2 shrink-0"
          title="Upload file from computer"
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{uploading ? 'Uploading...' : 'Upload'}</span>
        </button>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="admin-button-secondary text-xs px-3 py-2 shrink-0 text-purple-300"
          title="Choose from Media Library"
        >
          {isVideoField ? <VideoIcon className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">Media Library</span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-2 text-text-muted hover:text-red-400 transition-colors"
            title="Clear media URL"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Live Media Preview Box */}
      {value ? (
        <div className="relative aspect-video max-w-xs overflow-hidden rounded-xl border border-white/10 bg-black/60 shadow-lg mt-2">
          {isVideoField ? (
            <video
              src={resolved}
              controls
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={resolved}
              alt="Media preview"
              className="h-full w-full object-cover"
              onError={(e) => { e.currentTarget.style.display = 'none' }}
            />
          )}
        </div>
      ) : null}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => onChange(url)}
        allowedTypes={isVideoField ? 'video' : 'image'}
      />
    </div>
  )
}

function CmsField({ field, form }) {
  if (field.type === 'collection') return null
  if (field.type === 'boolean') {
    return (
      <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.02] px-4 py-3 text-xs font-semibold text-white/80">
        <input type="checkbox" {...form.register(field.path)} className="h-4 w-4 accent-violet-500" />
        {field.label}
      </label>
    )
  }
  if (field.type === 'select') {
    return (
      <label className="block space-y-1.5">
        {fieldLabel(field)}
        <select {...form.register(field.path)} className="admin-input">
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    )
  }
  if (field.type === 'textarea') {
    return (
      <label className="block space-y-1.5 sm:col-span-2">
        {fieldLabel(field)}
        <textarea {...form.register(field.path)} rows={4} className="admin-input" placeholder={field.placeholder} />
      </label>
    )
  }
  if (field.type === 'image' || field.type === 'video') {
    const currentValue = form.watch(field.path) || ''
    return (
      <div className={field.type === 'video' ? 'sm:col-span-2' : ''}>
        <MediaFieldInput
          field={field}
          value={currentValue}
          onChange={(nextUrl) => form.setValue(field.path, nextUrl, { shouldDirty: true })}
        />
      </div>
    )
  }
  return (
    <label className="block space-y-1.5">
      {fieldLabel(field)}
      <input
        type={field.type === 'number' ? 'number' : 'text'}
        {...form.register(field.path, field.type === 'number' ? { valueAsNumber: true } : undefined)}
        className="admin-input"
        placeholder={field.placeholder}
      />
    </label>
  )
}

function CollectionEditor({ field, draftContent, onAdd, onRemove, onUpdate }) {
  const items = getValue(draftContent, field.path) || []
  const [collapsedMap, setCollapsedMap] = useState({})

  const toggleCollapse = (index) => {
    setCollapsedMap((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  const collapseAll = () => {
    const nextMap = {}
    items.forEach((_, idx) => { nextMap[idx] = true })
    setCollapsedMap(nextMap)
  }

  const expandAll = () => {
    setCollapsedMap({})
  }

  const moveItem = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= items.length) return
    const reordered = [...items]
    const [moved] = reordered.splice(fromIndex, 1)
    reordered.splice(toIndex, 0, moved)
    reordered.forEach((item, idx) => { item.sortOrder = idx + 1 })
    onUpdate(field.path, 0, '_replace_all_', reordered)
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-5 space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>{field.label}</span>
            <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-xs font-bold text-purple-300 border border-purple-500/30">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Add, edit, collapse, reorder, and configure media autoplay for public display.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {items.length > 0 && (
            <>
              <button type="button" onClick={expandAll} className="admin-button-secondary text-xs px-2.5 py-1.5">
                Expand All
              </button>
              <button type="button" onClick={collapseAll} className="admin-button-secondary text-xs px-2.5 py-1.5">
                Collapse All
              </button>
            </>
          )}
          <button type="button" onClick={() => onAdd(field)} className="admin-button-secondary text-xs">
            <Plus className="h-4 w-4 text-purple-400" /> Add {field.itemLabel}
          </button>
        </div>
      </div>

      {/* Item List */}
      <div className="space-y-3">
        {items.map((item, index) => {
          const isCollapsed = Boolean(collapsedMap[index])
          const titleText = item.title || item.name || `${field.itemLabel} #${index + 1}`
          const categoryText = item.category || ''
          const thumbUrl = resolveMediaUrl(item.thumbnailUrl || item.thumbnail || item.image || '')
          const isItemVisible = item.isVisible !== false && item.visible !== false
          const isAutoplay = Boolean(item.autoplay)

          return (
            <div
              key={`${item.id || item.title || field.itemLabel}-${index}`}
              className="rounded-xl border border-white/10 bg-white/[.02] overflow-hidden transition-all"
            >
              {/* Item Header Accordion Bar */}
              <div
                onClick={() => toggleCollapse(index)}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-white/[.03] hover:bg-white/[.06] cursor-pointer border-b border-white/5"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button type="button" className="text-text-muted hover:text-white shrink-0">
                    {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                  </button>

                  {/* Thumbnail Badge */}
                  {thumbUrl ? (
                    <img src={thumbUrl} alt="" className="h-8 w-8 rounded-lg object-cover border border-white/10 shrink-0" />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-300 shrink-0">
                      <VideoIcon className="h-4 w-4" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white truncate">{titleText}</span>
                      {categoryText && (
                        <span className="hidden sm:inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                          {categoryText}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Header Action Badges & Reorder Controls */}
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {isAutoplay && (
                    <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                      <Play className="h-3 w-3 fill-emerald-300" /> Autoplay
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onUpdate(field.path, index, 'visible', !isItemVisible)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border transition-colors ${
                      isItemVisible
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-red-500/20 text-red-300 border-red-500/30'
                    }`}
                  >
                    {isItemVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    <span>{isItemVisible ? 'Visible' : 'Hidden'}</span>
                  </button>

                  <div className="flex items-center gap-1 border-l border-r border-white/10 px-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveItem(index, index - 1)}
                      className="p-1 text-text-muted hover:text-white disabled:opacity-30"
                      title="Move Up"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === items.length - 1}
                      onClick={() => moveItem(index, index + 1)}
                      className="p-1 text-text-muted hover:text-white disabled:opacity-30"
                      title="Move Down"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(field.path, index)}
                    className="p-1 text-red-400 hover:text-red-300 transition-colors"
                    title={`Delete ${field.itemLabel}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Item Expanded Form Body */}
              {!isCollapsed && (
                <div className="p-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {field.fields.map((itemField) => {
                      const currentValue = item[itemField.path]
                      const value = Array.isArray(currentValue) ? currentValue.join(', ') : currentValue ?? ''

                      const updateValue = (next) =>
                        onUpdate(
                          field.path,
                          index,
                          itemField.path,
                          Array.isArray(currentValue) ? next.split(',').map((entry) => entry.trim()).filter(Boolean) : next
                        )

                      if (itemField.type === 'boolean') {
                        return (
                          <label
                            key={itemField.path}
                            className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/80 bg-white/[.01]"
                          >
                            <input
                              type="checkbox"
                              checked={currentValue !== false}
                              onChange={(event) => updateValue(event.target.checked)}
                              className="h-4 w-4 accent-violet-500"
                            />
                            {itemField.label}
                          </label>
                        )
                      }

                      if (itemField.type === 'select') {
                        return (
                          <label key={itemField.path} className="block space-y-1">
                            <span className="text-xs text-text-muted">{itemField.label}</span>
                            <select
                              value={value || itemField.options?.[0]?.value || ''}
                              onChange={(event) => updateValue(event.target.value)}
                              className="admin-input text-xs"
                            >
                              {itemField.options?.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        )
                      }

                      if (itemField.type === 'image' || itemField.type === 'video') {
                        return (
                          <div key={itemField.path} className="sm:col-span-2">
                            <MediaFieldInput
                              field={itemField}
                              value={value}
                              onChange={(nextUrl) => updateValue(nextUrl)}
                            />
                          </div>
                        )
                      }

                      return (
                        <label
                          key={itemField.path}
                          className={`block space-y-1 ${itemField.type === 'textarea' ? 'sm:col-span-2' : ''}`}
                        >
                          <span className="text-xs text-text-muted">{itemField.label}</span>
                          {itemField.type === 'textarea' ? (
                            <textarea
                              value={value}
                              onChange={(event) => updateValue(event.target.value)}
                              rows={3}
                              className="admin-input text-xs"
                              placeholder={itemField.placeholder}
                            />
                          ) : (
                            <input
                              type={itemField.type === 'number' ? 'number' : 'text'}
                              value={value}
                              onChange={(event) =>
                                updateValue(itemField.type === 'number' ? Number(event.target.value) || 0 : event.target.value)
                              }
                              className="admin-input text-xs"
                              placeholder={itemField.placeholder}
                            />
                          )}
                        </label>
                      )
                    })}

                    <label className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/80 bg-white/[.01]">
                      <input
                        type="checkbox"
                        checked={item.isVisible !== false && item.visible !== false}
                        onChange={(event) => onUpdate(field.path, index, 'visible', event.target.checked)}
                        className="h-4 w-4 accent-violet-500"
                      />
                      Show this {field.itemLabel.toLowerCase()} publicly
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs text-text-muted">Sort order</span>
                      <input
                        type="number"
                        value={item.sortOrder ?? index + 1}
                        onChange={(event) => onUpdate(field.path, index, 'sortOrder', Number(event.target.value) || 0)}
                        className="admin-input text-xs"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function CmsSectionEditorFields({ schema, form, draftContent, onAdd, onRemove, onUpdate }) {
  const fields = schema.fields || []
  const basicFields = fields.filter((field) => field.type !== 'collection')
  const collections = fields.filter((field) => field.type === 'collection')

  return (
    <>
      {basicFields.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[.02] p-5">
          <h3 className="mb-4 text-base font-bold text-white">{schema.title}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {basicFields.map((field) => (
              <CmsField key={field.path} field={field} form={form} />
            ))}
          </div>
        </div>
      )}
      {collections.map((field) => (
        <CollectionEditor
          key={field.path}
          field={field}
          draftContent={draftContent}
          onAdd={onAdd}
          onRemove={onRemove}
          onUpdate={onUpdate}
        />
      ))}
      {fields.length === 0 && (
        <p className="rounded-xl border border-white/10 bg-white/[.02] p-4 text-sm text-text-muted">
          This legacy section has no public component contract yet. Use Advanced JSON only when updating an existing compatible record.
        </p>
      )}
    </>
  )
}
