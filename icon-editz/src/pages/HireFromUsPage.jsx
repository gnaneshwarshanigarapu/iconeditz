import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Loader2 } from 'lucide-react'
import { request } from '../utils/api'
import { useCmsPage } from '../services/cms'
import { trackMetaLead } from '../lib/metaPixel'
import { trackGA4GenerateLead } from '../lib/ga4'
import PageSkeleton from '../components/loading/PageSkeleton'

const services = ['Video Editing', 'Motion Graphics', 'Branding', 'Logo Design', 'YouTube Editing', 'Instagram Reels', 'Wedding Editing', 'Commercial Ads', 'Other']
const initialForm = { client_name: '', email: '', phone: '', company: '', project_type: '', budget: '', deadline: '', location: '', service: '', message: '', reference_link: '', preferred_contact: 'Email' }
const fieldClass = 'mt-2 w-full rounded-xl border border-[#27312D] bg-[#080E0C]/70 px-4 py-3 text-sm text-[#FFFFFF] outline-none transition focus:border-[#8B45F7] focus:ring-2 focus:ring-[#8B45F7]/20'

export default function HireFromUsPage() {
  const { content } = useCmsPage('hire')
  const hero = content.hero || {}
  const formCms = content.form || {}
  const contact = content.contact || {}
  const [form, setForm] = useState(initialForm)
  const [files, setFiles] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState('')
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setNotice('')
    if (!event.currentTarget.reportValidity()) return
    setSubmitting(true)
    try {
      const body = new FormData()
      Object.entries(form).forEach(([key, value]) => body.append(key, value))
      files.forEach((file) => body.append('files', file))
      const res = await request('/api/hire-requests', { method: 'POST', body, token: null })
      const eventId = res?.eventId || (res?.data?.id ? `lead_hire_${res.data.id}` : undefined)
      trackMetaLead({ content_name: 'Hire Enquiry', service: form.service }, eventId)
      trackGA4GenerateLead({ lead_type: 'Hire Enquiry', service: form.service })
      setForm(initialForm)
      setFiles([])
      event.currentTarget.reset()
      setNotice(formCms.successMessage || 'Thank you! We received your enquiry.')
    } catch (error) { setNotice(error.message || formCms.errorMessage || 'Unable to send your enquiry. Please try again.') } finally { setSubmitting(false) }
  }

  return (
    <div className="relative overflow-hidden bg-[#080E0C] py-32 text-[#FFFFFF]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(139,69,247,0.14),transparent_28%),radial-gradient(circle_at_80%_70%,rgba(32,41,35,0.28),transparent_35%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[.82fr_1fr] lg:px-8">
        <motion.section initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="self-center space-y-8">
          <div>
            <span className="inline-flex rounded-full border border-[#8B45F7]/35 bg-[#111A16] px-4 py-2 text-xs font-semibold tracking-[.18em] text-[#C4A5FF]">{hero.eyebrow || 'BOOK ICON EDITZ'}</span>
            <h1 className="mt-6 text-4xl font-semibold leading-[.98] tracking-tight sm:text-5xl lg:text-6xl">{hero.heading || "Transform your creative vision into reality."}</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#B3BDB8] sm:text-lg">{hero.description || 'Master professional video editing skills or hire us for custom creative storytelling, 3D lyric visualizers, and brand motion graphics.'}</p>
          </div>

          {/* Smartphone Mockup Card */}
          <div className="relative max-w-[340px] overflow-hidden rounded-[2.5rem] border-[4px] border-[#27312D] bg-[#111A16] p-4 shadow-[0_30px_90px_rgba(139,69,247,0.18)] backdrop-blur-2xl">
            <div className="mx-auto mb-4 h-4 w-28 rounded-full bg-[#080E0C] border border-[#27312D]" />

            <div className="rounded-2xl border border-[#27312D] bg-[#0D1511] p-4 text-center">
              <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#8B45F7] shadow-glow-purple">
                <img src="/assets/logos/icon-editz.jpg" alt="Profile" className="h-full w-full object-cover" />
              </div>

              <h3 className="mt-3 text-base font-extrabold text-[#FFFFFF]">{hero.profileName || 'ICON EDITZ'}</h3>

              <button type="button" className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#8B45F7] to-[#6E2EE0] py-2 text-xs font-bold text-[#FFFFFF] shadow-md">
                Follow Us
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {['REEL', 'POST', 'VIDEO'].map((tag, idx) => (
                <div key={idx} className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[#27312D] bg-gradient-to-b from-[#202923] to-[#080E0C] p-2 text-left">
                  <span className="rounded bg-[#8B45F7]/40 px-1 py-0.5 text-[8px] font-black text-[#FFFFFF] uppercase">{tag}</span>
                  <p className="absolute bottom-2 left-2 right-2 text-[10px] font-bold text-[#FFFFFF] leading-tight">Project {idx + 1}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">{(contact.cards || ['Fast Response', 'Professional Editing', 'Brand Strategy', 'Worldwide Remote Service']).map((item, index) => { const label = typeof item === 'string' ? item : item.title || item.label || ''; return <div key={`${label}-${index}`} className="flex items-center gap-3 rounded-2xl border border-[#27312D] bg-[#111A16] p-4 shadow-xl backdrop-blur-xl"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#8B45F7]/20 text-[#C4A5FF]"><Check className="h-4 w-4" /></span><span className="text-sm font-semibold">{label}</span></div> })}</div>
        </motion.section>

        <motion.form initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} onSubmit={submit} className="rounded-[2rem] border border-[#27312D] bg-[#111A16] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={formCms.clientNameLabel || 'Client Name'} required value={form.client_name} onChange={(v) => set('client_name', v)} />
            <Field label={formCms.emailLabel || 'Email Address'} type="email" required value={form.email} onChange={(v) => set('email', v)} />
            <Field label={formCms.phoneLabel || 'Phone Number'} type="tel" required value={form.phone} onChange={(v) => set('phone', v)} />
            <Field label={formCms.companyLabel || 'Company (optional)'} value={form.company} onChange={(v) => set('company', v)} />
            <Field label={formCms.projectTypeLabel || 'Project Type'} required value={form.project_type} onChange={(v) => set('project_type', v)} />
            <Field label={formCms.budgetLabel || 'Budget'} required value={form.budget} onChange={(v) => set('budget', v)} placeholder={formCms.budgetPlaceholder || 'e.g. ₹25,000–₹50,000'} />
            <Field label={formCms.deadlineLabel || 'Deadline'} type="date" required value={form.deadline} onChange={(v) => set('deadline', v)} />
            <Field label={formCms.locationLabel || 'Location'} required value={form.location} onChange={(v) => set('location', v)} />
            <label className="block sm:col-span-2"><span className="text-sm font-medium text-[#B3BDB8]">{formCms.serviceLabel || 'Service Required'}</span><select required value={form.service} onChange={(e) => set('service', e.target.value)} className={fieldClass}><option value="">{formCms.servicePlaceholder || 'Select a service'}</option>{services.map((service) => <option key={service}>{service}</option>)}</select></label>
            <label className="block sm:col-span-2"><span className="text-sm font-medium text-[#B3BDB8]">{formCms.messageLabel || 'Message'}</span><textarea required value={form.message} onChange={(e) => set('message', e.target.value)} rows="4" className={fieldClass} /></label>
            <Field label={formCms.referenceLinkLabel || 'Reference Link'} type="url" value={form.reference_link} onChange={(v) => set('reference_link', v)} placeholder="https://" />
            <label className="block"><span className="text-sm font-medium text-[#B3BDB8]">{formCms.uploadFilesLabel || 'Upload Files'}</span><input type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} className="mt-2 block w-full text-sm text-[#B3BDB8] file:mr-3 file:rounded-full file:border-0 file:bg-[#8B45F7]/20 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#C4A5FF]" />{files.length > 0 && <p className="mt-2 text-xs text-[#73807A]">{files.length} file(s) selected</p>}</label>
            <fieldset className="sm:col-span-2"><legend className="text-sm font-medium text-[#B3BDB8]">{formCms.preferredContactLabel || 'Preferred Contact'}</legend><div className="mt-2 flex flex-wrap gap-3">{['Email', 'WhatsApp', 'Call'].map((option) => <label key={option} className="cursor-pointer"><input className="sr-only" type="radio" checked={form.preferred_contact === option} onChange={() => set('preferred_contact', option)} /><span className={`inline-flex rounded-full border px-4 py-2 text-sm ${form.preferred_contact === option ? 'border-[#8B45F7]/60 bg-[#202923] text-[#FFFFFF]' : 'border-[#27312D] bg-[#080E0C]/60 text-[#B3BDB8]'}`}>{option}</span></label>)}</div></fieldset>
          </div>
          {notice && <p className={`mt-5 rounded-xl border p-3 text-sm ${notice.startsWith('Thank') ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100' : 'border-red-400/30 bg-red-400/10 text-red-100'}`}>{notice}</p>}
          <button disabled={submitting} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8B45F7] to-[#6E2EE0] hover:from-[#A879FF] hover:to-[#8B45F7] px-6 py-4 font-semibold text-[#FFFFFF] shadow-glow-purple transition hover:scale-[1.01] disabled:opacity-60">{submitting && <Loader2 className="h-4 w-4 animate-spin" />}{formCms.submitLabel || 'Send Project Enquiry'}</button>
        </motion.form>
      </div>
    </div>
  )
}

function Field({ label, type = 'text', required, value, onChange, placeholder }) { return <label className="block"><span className="text-sm font-medium text-[#B3BDB8]">{label}</span><input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={fieldClass} /></label> }
