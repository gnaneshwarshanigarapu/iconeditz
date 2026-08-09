import React from 'react'
import { Plus, Trash2 } from 'lucide-react'

const getValue = (object, path) => path.split('.').reduce((value, key) => value?.[key], object)

const fieldLabel = (field) => <span className="text-xs font-semibold text-white/80">{field.label}</span>

function CmsField({ field, form }) {
  if (field.type === 'collection') return null
  if (field.type === 'boolean') {
    return <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.02] px-4 py-3 text-xs font-semibold text-white/80"><input type="checkbox" {...form.register(field.path)} className="h-4 w-4 accent-violet-500" />{field.label}</label>
  }
  if (field.type === 'textarea') {
    return <label className="block space-y-1.5 sm:col-span-2">{fieldLabel(field)}<textarea {...form.register(field.path)} rows={4} className="admin-input" placeholder={field.placeholder} /></label>
  }
  return <label className="block space-y-1.5">{fieldLabel(field)}<input type={field.type === 'number' ? 'number' : 'text'} {...form.register(field.path, field.type === 'number' ? { valueAsNumber: true } : undefined)} className="admin-input" placeholder={field.placeholder} /></label>
}

function CollectionEditor({ field, draftContent, onAdd, onRemove, onUpdate }) {
  const items = getValue(draftContent, field.path) || []
  return <div className="rounded-2xl border border-white/10 bg-black/20 p-5 space-y-4">
    <div className="flex items-center justify-between gap-4"><div><h3 className="text-base font-bold text-white">{field.label}</h3><p className="text-xs text-text-muted">Add, edit, hide, and order the {field.itemLabel.toLowerCase()}s shown publicly.</p></div><button type="button" onClick={() => onAdd(field)} className="admin-button-secondary text-xs"><Plus className="h-4 w-4" /> Add {field.itemLabel}</button></div>
    <div className="space-y-4">
      {items.map((item, index) => <div key={`${item.id || item.title || item.name || field.itemLabel}-${index}`} className="rounded-xl border border-white/10 bg-white/[.02] p-4 space-y-3">
        <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase text-purple-300">{field.itemLabel} {index + 1}</span><button type="button" onClick={() => onRemove(field.path, index)} className="p-1 text-red-400 hover:text-red-300" aria-label={`Delete ${field.itemLabel}`}><Trash2 className="h-4 w-4" /></button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {field.fields.map((itemField) => { const currentValue = item[itemField.path]; const value = Array.isArray(currentValue) ? currentValue.join(', ') : currentValue ?? ''; const updateValue = (next) => onUpdate(field.path, index, itemField.path, Array.isArray(currentValue) ? next.split(',').map((entry) => entry.trim()).filter(Boolean) : next); return itemField.type === 'boolean' ? <label key={itemField.path} className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/80"><input type="checkbox" checked={currentValue !== false} onChange={(event) => updateValue(event.target.checked)} className="h-4 w-4 accent-violet-500" />{itemField.label}</label> : <label key={itemField.path} className={`block space-y-1 ${itemField.type === 'textarea' ? 'sm:col-span-2' : ''}`}><span className="text-xs text-text-muted">{itemField.label}</span>{itemField.type === 'textarea' ? <textarea value={value} onChange={(event) => updateValue(event.target.value)} rows={3} className="admin-input text-xs" placeholder={itemField.placeholder} /> : <input type={itemField.type === 'number' ? 'number' : 'text'} value={value} onChange={(event) => updateValue(itemField.type === 'number' ? Number(event.target.value) || 0 : event.target.value)} className="admin-input text-xs" placeholder={itemField.placeholder} />}</label> })}
          <label className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/80"><input type="checkbox" checked={item.isVisible !== false && item.visible !== false} onChange={(event) => onUpdate(field.path, index, 'isVisible', event.target.checked)} className="h-4 w-4 accent-violet-500" /> Show this {field.itemLabel.toLowerCase()}</label>
          <label className="block space-y-1"><span className="text-xs text-text-muted">Sort order</span><input type="number" value={item.sortOrder ?? index + 1} onChange={(event) => onUpdate(field.path, index, 'sortOrder', Number(event.target.value) || 0)} className="admin-input text-xs" /></label>
        </div>
      </div>)}
    </div>
  </div>
}

export default function CmsSectionEditorFields({ schema, form, draftContent, onAdd, onRemove, onUpdate }) {
  const fields = schema.fields || []
  const basicFields = fields.filter((field) => field.type !== 'collection')
  const collections = fields.filter((field) => field.type === 'collection')
  return <>
    {basicFields.length > 0 && <div className="rounded-2xl border border-white/10 bg-white/[.02] p-5"><h3 className="mb-4 text-base font-bold text-white">{schema.title}</h3><div className="grid gap-4 sm:grid-cols-2">{basicFields.map((field) => <CmsField key={field.path} field={field} form={form} />)}</div></div>}
    {collections.map((field) => <CollectionEditor key={field.path} field={field} draftContent={draftContent} onAdd={onAdd} onRemove={onRemove} onUpdate={onUpdate} />)}
    {fields.length === 0 && <p className="rounded-xl border border-white/10 bg-white/[.02] p-4 text-sm text-text-muted">This legacy section has no public component contract yet. Use Advanced JSON only when updating an existing compatible record.</p>}
  </>
}
