// src/pages/tools/TanglishCaptionDashboard.jsx
import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FiUploadCloud, FiCheck, FiCopy, FiRefreshCw, FiEdit3, 
  FiFilm, FiSliders, FiZap, FiTrash2, FiAlertCircle, FiClock,
  FiCheckCircle, FiInfo, FiChevronRight, FiSave, FiDownload
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import CaptionPricingModal from '../../components/tools/CaptionPricingModal'
import Seo from '../../components/Seo'

// Sub-components
import CaptionPresetsGrid, { CAPTION_PRESETS } from '../../components/tools/caption/CaptionPresetsGrid'
import CaptionVideoPreview from '../../components/tools/caption/CaptionVideoPreview'
import CaptionStylePanel from '../../components/tools/caption/CaptionStylePanel'
import CaptionTimeline from '../../components/tools/caption/CaptionTimeline'

const PLATFORMS = [
  { id: 'Instagram Reels', name: 'Instagram Reels', icon: '📸' },
  { id: 'YouTube Shorts', name: 'YouTube Shorts', icon: '▶️' },
  { id: 'Facebook Reels', name: 'Facebook Reels', icon: '📘' },
]

const CAPTION_STYLES = [
  { id: 'Trending', name: 'Trending', desc: 'Catchy viral internet trends' },
  { id: 'Mass', name: 'Mass', desc: 'Energetic punchy Telugu creator style' },
  { id: 'Funny', name: 'Funny', desc: 'Humorous Telugu comedy punchlines' },
  { id: 'Professional', name: 'Professional', desc: 'Polite clean business language' },
  { id: 'Emotional', name: 'Emotional', desc: 'Heartfelt deep thoughts' },
  { id: 'Product', name: 'Product', desc: 'Ecommerce & showcase promo' },
  { id: 'Village', name: 'Village', desc: 'Authentic local slang vibes' },
  { id: 'Love', name: 'Love', desc: 'Romantic and emotional feelings' },
  { id: 'Motivational', name: 'Motivational', desc: 'Inspiring life quotes' },
  { id: 'Attitude', name: 'Attitude', desc: 'Bold swagger Telugu quotes' },
]

const STAGES = [
  'Analyzing video...',
  'Understanding scenes...',
  'Writing Tanglish caption...',
  'Polishing hook...',
  'Finalizing caption...',
]

export default function TanglishCaptionDashboard() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()

  // State
  const [usage, setUsage] = useState({ available_credits: 3, free_credits: 3, paid_credits: 0, total_used: 0 })
  const isUserAdmin = Boolean(isAdmin || usage?.is_admin || usage?.unlimited)
  const [loadingUsage, setLoadingUsage] = useState(true)
  const [isPricingOpen, setIsPricingOpen] = useState(false)

  // Media state
  const [selectedFile, setSelectedFile] = useState(null)
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(null)
  const [videoMetadata, setVideoMetadata] = useState({ duration: 28, size: 0, name: '' })
  const [validationError, setValidationError] = useState('')

  // Settings & Style state
  const [spokenLanguage, setSpokenLanguage] = useState('Telugu')
  const [captionLanguage, setCaptionLanguage] = useState('Tanglish')
  const [platform, setPlatform] = useState('Instagram Reels')
  const [style, setStyle] = useState('Trending')
  const [videoDescription, setVideoDescription] = useState('')
  const [activePresetId, setActivePresetId] = useState('icon_bold')
  const [styleConfig, setStyleConfig] = useState(CAPTION_PRESETS[0].config)

  // Generation & Segments state
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentStage, setCurrentStage] = useState(0)
  const [generationResult, setGenerationResult] = useState(null)
  const [captionText, setCaptionText] = useState('Ee video chusaka normal content anni boring anipisthayi 🔥')
  
  const [segments, setSegments] = useState([
    { id: 'seg_1', startTime: '00:00.00', endTime: '00:03.00', text: 'Ee video chusaka' },
    { id: 'seg_2', startTime: '00:03.00', endTime: '00:06.50', text: 'normal content anni' },
    { id: 'seg_3', startTime: '00:06.50', endTime: '00:09.50', text: 'boring anipisthayi 🔥' },
  ])
  const [activeSegmentId, setActiveSegmentId] = useState('seg_1')
  
  // Video player controls
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const [toastMessage, setToastMessage] = useState('')
  const [genError, setGenError] = useState('')
  const [isRegenConfirmOpen, setIsRegenConfirmOpen] = useState(false)

  const fileInputRef = useRef(null)

  // Fetch Usage
  const fetchUsage = async () => {
    try {
      const token = (await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token
      if (!token) {
        setLoadingUsage(false)
        return
      }
      const res = await fetch('/api/captions?action=usage', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success && data.data) {
        setUsage(data.data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingUsage(false)
    }
  }

  useEffect(() => {
    fetchUsage()
  }, [])

  // Preset Selection
  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id)
    setStyleConfig(preset.config)
    showToast(`✓ Applied ${preset.name} style preset!`)
  }

  // File Upload Handlers
  const handleFileSelect = (file) => {
    setValidationError('')
    setGenError('')
    if (!file) return

    const validMimeTypes = ['video/mp4', 'video/quicktime', 'video/webm']
    const validExts = ['.mp4', '.mov', '.webm']
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!validMimeTypes.includes(file.type) && !validExts.includes(ext)) {
      setValidationError('Unsupported video format. Please upload MP4, MOV, or WebM.')
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setValidationError('Video file size exceeds maximum limit of 50 MB.')
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setSelectedFile(file)
    setVideoPreviewUrl(objectUrl)

    const tempVideo = document.createElement('video')
    tempVideo.src = objectUrl
    tempVideo.onloadedmetadata = () => {
      const durationSeconds = Math.round(tempVideo.duration)
      if (durationSeconds > 60) {
        setValidationError('Video duration exceeds maximum limit of 60 seconds.')
        setSelectedFile(null)
        setVideoPreviewUrl(null)
        return
      }
      setVideoMetadata({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1),
        duration: durationSeconds,
      })
    }
  }

  const handleRemoveVideo = () => {
    setSelectedFile(null)
    setVideoPreviewUrl(null)
    setVideoMetadata({ duration: 0, size: 0, name: '' })
    setValidationError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Generation Action
  const handleGenerate = async () => {
    setValidationError('')
    setGenError('')

    if (!selectedFile && !videoDescription) {
      setValidationError('Please upload a video or provide a video description.')
      return
    }

    if (!isUserAdmin && usage.available_credits <= 0) {
      setIsPricingOpen(true)
      return
    }

    setIsGenerating(true)
    setGenError('')
    setCurrentStage(0)

    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev))
    }, 1500)

    try {
      const token = (await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token

      const payload = {
        video_name: videoMetadata.name || 'uploaded-reel.mp4',
        video_size: selectedFile ? selectedFile.size : 0,
        video_duration: videoMetadata.duration || 0,
        platform,
        style,
        spoken_language: spokenLanguage,
        caption_language: captionLanguage,
        video_description: videoDescription,
      }

      const res = await fetch('/api/captions?route=captions/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const json = await res.json()
      clearInterval(interval)

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to generate caption.')
      }

      const result = json.data
      setGenerationResult(result)
      setCaptionText(result.main_caption || result.hook || 'Ee video chusaka normal content anni boring anipisthayi 🔥')

      // Convert main caption into segments
      const parts = (result.main_caption || '').split(/(?<=[.!?])\s+/)
      const newSegs = parts.length > 0 ? parts.map((txt, i) => ({
        id: `seg_${i + 1}`,
        startTime: `00:0${i * 3}.00`,
        endTime: `00:0${(i + 1) * 3}.00`,
        text: txt,
      })) : segments

      setSegments(newSegs)
      setActiveSegmentId(newSegs[0]?.id || 'seg_1')
      fetchUsage()
      showToast('✨ Icon Tanglish Caption generated successfully!')
    } catch (err) {
      clearInterval(interval)
      setGenError(err.message || 'Something went wrong while generating your caption. Your credit has not been charged.')
    } finally {
      setIsGenerating(false)
    }
  }

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleCopyText = () => {
    navigator.clipboard.writeText(captionText)
    showToast('✓ Copied caption text to clipboard!')
  }

  // Segment operations
  const handleUpdateSegment = (id, fields) => {
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...fields } : s))
    )
    const activeSeg = segments.find((s) => s.id === id)
    if (activeSeg && fields.text) {
      setCaptionText(fields.text)
    }
  }

  const handleAddSegment = () => {
    const newId = `seg_${Date.now()}`
    const lastSeg = segments[segments.length - 1]
    const newSeg = {
      id: newId,
      startTime: lastSeg ? lastSeg.endTime : '00:00.00',
      endTime: '00:12.00',
      text: 'New Tanglish caption line...',
    }
    setSegments([...segments, newSeg])
    setActiveSegmentId(newId)
  }

  const handleDeleteSegment = (id) => {
    if (segments.length <= 1) return
    setSegments(segments.filter((s) => s.id !== id))
    setActiveSegmentId(segments[0]?.id)
  }

  return (
    <div className="min-h-screen bg-[#090514] text-text font-sans pb-16 selection:bg-primary selection:text-white">
      <Seo
        title="Icon AI Tanglish Caption Generator & Video Editor | IconEditz"
        description="Create viral Telugu + English Tanglish captions for Instagram Reels, YouTube Shorts and Facebook Reels with IconEditz AI Caption Editor."
      />

      {/* Pricing Modal */}
      <CaptionPricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        userUsage={usage}
        onSuccess={() => {
          setIsPricingOpen(false)
          fetchUsage()
        }}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 z-50 rounded-2xl bg-gradient-purple px-5 py-3 text-xs font-bold text-white shadow-glow-purple flex items-center gap-2"
          >
            <FiCheckCircle /> {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* TOP HEADER & CREDIT METER */}
        <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-[#120c24] via-[#170e30] to-[#0f0a1f] p-6 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-text-muted">
              <span>ICON EDITZ</span>
              <FiChevronRight className="text-[10px]" />
              <span>AI TOOLS</span>
              <FiChevronRight className="text-[10px]" />
              <span className="text-primary font-bold">ICON CAPTION EDITOR</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <FiZap className="text-primary animate-pulse" /> Icon Caption Editor
            </h1>
            <p className="mt-1 text-xs text-text-muted">
              Create, style and animate captions for your videos.
            </p>
          </div>

          {/* Right Header Actions & Credits */}
          <div className="flex flex-wrap items-center gap-3">
            {isUserAdmin ? (
              <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-white/10 bg-[#120c24]/90 shadow-xl">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-purple text-white shadow-glow-purple">
                  <FiZap size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-primary/20 text-primary border border-primary/30 text-[10px] font-extrabold uppercase">
                      ADMIN
                    </span>
                    <span className="text-xs font-bold text-white">UNLIMITED FREE</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl border border-white/10 bg-[#120c24]/90 shadow-xl space-y-1">
                <div className="flex items-center justify-between text-[10px] font-bold text-text-muted uppercase">
                  <span>AI CREDITS</span>
                  <span>{usage.available_credits} / 30</span>
                </div>
                <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-purple rounded-full"
                    style={{ width: `${Math.min(100, (usage.available_credits / 30) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <Link
              to="/tools/tanglish-caption/history"
              className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition text-xs font-semibold flex items-center gap-1.5"
            >
              <FiClock size={16} /> History
            </Link>

            <button
              type="button"
              onClick={handleCopyText}
              className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition flex items-center gap-1.5"
            >
              <FiCopy /> Copy Text
            </button>

            <button
              type="button"
              onClick={() => showToast('Exporting caption file...')}
              className="px-4 py-2.5 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple hover:scale-[1.02] transition flex items-center gap-1.5"
            >
              <FiDownload /> Export
            </button>
          </div>
        </div>

        {/* THREE-PANEL EDITOR WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* PANEL 1: LEFT PANEL — CAPTION PRESETS & VIDEO UPLOAD (3 Columns) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* CAPTION PRESETS GRID */}
            <div className="p-5 rounded-3xl border border-white/10 bg-[#120c24]/90 shadow-2xl backdrop-blur-xl space-y-4">
              <CaptionPresetsGrid
                activePresetId={activePresetId}
                onSelectPreset={handleSelectPreset}
              />
            </div>

            {/* UPLOAD & SETTINGS PANEL */}
            <div className="p-5 rounded-3xl border border-white/10 bg-[#120c24]/90 shadow-2xl backdrop-blur-xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">VIDEO & SETTINGS</h3>

              {validationError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <FiAlertCircle className="shrink-0" /> {validationError}
                </div>
              )}

              {!selectedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/15 hover:border-primary/50 rounded-2xl p-6 text-center cursor-pointer transition bg-white/[0.02] hover:bg-white/[0.04]"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    accept="video/mp4,video/quicktime,video/webm"
                    className="hidden"
                  />
                  <FiUploadCloud className="mx-auto text-2xl text-primary mb-2" />
                  <p className="text-xs font-bold text-white">Upload Video</p>
                  <p className="text-[10px] text-text-muted mt-1">MP4, MOV, WebM (Max 50MB / 60s)</p>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs flex items-center justify-between">
                  <span className="font-bold text-white truncate max-w-[140px]">{videoMetadata.name}</span>
                  <button onClick={handleRemoveVideo} className="text-rose-400 hover:text-rose-300 text-xs">Remove</button>
                </div>
              )}

              {/* Platform & Style Dropdowns */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-text-muted mb-1 font-semibold">Platform</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3 py-2 text-white outline-none"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-text-muted mb-1 font-semibold">Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3 py-2 text-white outline-none"
                  >
                    {CAPTION_STYLES.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="w-full py-3.5 rounded-2xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple hover:scale-[1.01] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGenerating ? <><FiRefreshCw className="animate-spin" /> {STAGES[currentStage]}</> : <><FiZap /> {isUserAdmin ? '✨ Generate Caption (Unlimited)' : '✨ Generate Caption'}</>}
              </button>
            </div>

          </div>

          {/* PANEL 2: CENTER PANEL — VIDEO PREVIEW & REAL-TIME OVERLAY (5 Columns) */}
          <div className="lg:col-span-5 space-y-6">
            <CaptionVideoPreview
              videoUrl={videoPreviewUrl}
              captionText={captionText}
              styleConfig={styleConfig}
              currentTime={currentTime}
              duration={videoMetadata.duration}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(!isPlaying)}
              onSeek={(val) => setCurrentTime(val)}
              onPrevSegment={() => {}}
              onNextSegment={() => {}}
            />
          </div>

          {/* PANEL 3: RIGHT PANEL — STYLE & EFFECT CONTROLS (4 Columns) */}
          <div className="lg:col-span-4 space-y-6">
            <CaptionStylePanel
              styleConfig={styleConfig}
              onChangeStyle={(newConfig) => setStyleConfig(newConfig)}
            />
          </div>

        </div>

        {/* BOTTOM PANEL — CAPTION TIMELINE & SEGMENTS */}
        <div className="w-full">
          <CaptionTimeline
            segments={segments}
            activeSegmentId={activeSegmentId}
            onSelectSegment={(id) => {
              setActiveSegmentId(id)
              const seg = segments.find((s) => s.id === id)
              if (seg) setCaptionText(seg.text)
            }}
            onUpdateSegment={handleUpdateSegment}
            onAddSegment={handleAddSegment}
            onDeleteSegment={handleDeleteSegment}
          />
        </div>

      </div>
    </div>
  )
}
