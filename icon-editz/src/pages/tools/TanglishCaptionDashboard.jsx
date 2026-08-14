// src/pages/tools/TanglishCaptionDashboard.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FiUploadCloud, FiCheck, FiCopy, FiRefreshCw, FiEdit3, 
  FiFilm, FiSliders, FiZap, FiTrash2, FiAlertCircle, FiClock,
  FiCheckCircle, FiInfo, FiChevronRight, FiSave, FiDownload,
  FiPlay, FiPause, FiArrowRight
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import CaptionPricingModal from '../../components/tools/CaptionPricingModal'
import Seo from '../../components/Seo'

// Utility for precise video & caption timing
import {
  parseTimeToSeconds,
  formatSecondsToTime,
  createTimedSegmentsFromText,
  generateSrt,
} from '../../utils/captionTiming'

// Sub-components
import CaptionPresetsGrid, { CAPTION_PRESETS } from '../../components/tools/caption/CaptionPresetsGrid'
import CaptionVideoPreview from '../../components/tools/caption/CaptionVideoPreview'
import CaptionStylePanel from '../../components/tools/caption/CaptionStylePanel'
import CaptionTimeline from '../../components/tools/caption/CaptionTimeline'

// State Machine Constants
const EDITOR_STATES = {
  UPLOAD: 'upload',
  READY_TO_GENERATE: 'ready_to_generate',
  GENERATING: 'generating',
  GENERATED: 'generated',
  EDITING: 'editing',
  ERROR: 'error',
}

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
  'Uploading video...',
  'Analyzing video...',
  'Understanding scenes...',
  'Reading available speech...',
  'Understanding the content...',
  'Creating Tanglish hook...',
  'Writing caption...',
  'Creating CTA...',
  'Selecting hashtags...',
  'Finalizing your caption...',
]

export default function TanglishCaptionDashboard() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()

  // Primary State Machine State
  const [editorState, setEditorState] = useState(EDITOR_STATES.UPLOAD)

  // Usage & Credits
  const [usage, setUsage] = useState({ available_credits: 3, free_credits: 3, paid_credits: 0, total_used: 0 })
  const isUserAdmin = Boolean(isAdmin || usage?.is_admin || usage?.unlimited)
  const [loadingUsage, setLoadingUsage] = useState(true)
  const [isPricingOpen, setIsPricingOpen] = useState(false)

  // Media state
  const [selectedFile, setSelectedFile] = useState(null)
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(null)
  const [videoMetadata, setVideoMetadata] = useState({ duration: 0, size: 0, name: '' })
  const [validationError, setValidationError] = useState('')

  // Settings & Style state
  const [spokenLanguage, setSpokenLanguage] = useState('Telugu')
  const [captionLanguage, setCaptionLanguage] = useState('Tanglish')
  const [platform, setPlatform] = useState('Instagram Reels')
  const [style, setStyle] = useState('Trending')
  const [videoDescription, setVideoDescription] = useState('')
  const [activePresetId, setActivePresetId] = useState('icon_bold')
  const [styleConfig, setStyleConfig] = useState(CAPTION_PRESETS[0].config)

  // Generation & Results state
  const [currentStage, setCurrentStage] = useState(0)
  const [generationResult, setGenerationResult] = useState(null)
  const [captionText, setCaptionText] = useState('')
  const [editedCaptions, setEditedCaptions] = useState({
    main_caption: '',
    short_caption: '',
    hook: '',
    cta: '',
    hashtags: [],
  })

  // Segments state & Single Source of Truth
  const [segments, setSegments] = useState([])
  const [activeSegmentId, setActiveSegmentId] = useState(null)

  // Video Player Controls & Time Sync Source
  const videoRef = useRef(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  // Feedback & Dialogs
  const [toastMessage, setToastMessage] = useState('')
  const [genError, setGenError] = useState('')
  const [isRegenConfirmOpen, setIsRegenConfirmOpen] = useState(false)

  const fileInputRef = useRef(null)

  // Calculate active caption segment based on video currentTime
  const activeSegment = useMemo(() => {
    if (!segments || segments.length === 0) return null
    return (
      segments.find((s) => {
        const start = parseTimeToSeconds(s.startTime)
        const end = parseTimeToSeconds(s.endTime)
        return currentTime >= start && currentTime < end
      }) || null
    )
  }, [segments, currentTime])

  // Synchronize activeSegmentId when activeSegment changes from video playback
  useEffect(() => {
    if (activeSegment && activeSegment.id !== activeSegmentId) {
      setActiveSegmentId(activeSegment.id)
    }
  }, [activeSegment, activeSegmentId])

  // Video Event Handlers (Single Source of Truth)
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const ct = videoRef.current.currentTime
      const dur = videoRef.current.duration || videoMetadata.duration || 0
      setCurrentTime(ct)
      if (dur > 0 && Math.abs(dur - videoMetadata.duration) > 0.5) {
        setVideoMetadata((prev) => ({ ...prev, duration: Math.round(dur) }))
      }
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = Math.round(videoRef.current.duration) || 0
      setVideoMetadata((prev) => ({ ...prev, duration: dur }))
    }
  }

  const handleEnded = () => {
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const handleTogglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        setIsPlaying(false)
      } else {
        videoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false))
      }
    } else {
      setIsPlaying(!isPlaying)
    }
  }

  const handleSeek = (targetTimeInSeconds) => {
    const clamped = Math.max(0, Math.min(targetTimeInSeconds, videoMetadata.duration || 60))
    if (videoRef.current) {
      videoRef.current.currentTime = clamped
    }
    setCurrentTime(clamped)
  }

  const handleSelectSegment = (id, startTimeSec) => {
    setActiveSegmentId(id)
    if (typeof startTimeSec === 'number') {
      handleSeek(startTimeSec)
    } else {
      const seg = segments.find((s) => s.id === id)
      if (seg) {
        handleSeek(parseTimeToSeconds(seg.startTime))
      }
    }
  }

  const handlePrevSegment = () => {
    if (segments.length === 0) return
    const idx = segments.findIndex((s) => s.id === activeSegmentId)
    const prevIdx = idx > 0 ? idx - 1 : segments.length - 1
    const prevSeg = segments[prevIdx]
    if (prevSeg) {
      handleSelectSegment(prevSeg.id, parseTimeToSeconds(prevSeg.startTime))
    }
  }

  const handleNextSegment = () => {
    if (segments.length === 0) return
    const idx = segments.findIndex((s) => s.id === activeSegmentId)
    const nextIdx = idx < segments.length - 1 ? idx + 1 : 0
    const nextSeg = segments[nextIdx]
    if (nextSeg) {
      handleSelectSegment(nextSeg.id, parseTimeToSeconds(nextSeg.startTime))
    }
  }

  // Helper to obtain fresh valid Supabase access token with auto-refresh & retry capability
  const getValidAccessToken = async () => {
    const { getSession, supabase } = await import('../../utils/supabase')
    const sessionRes = await getSession()
    let session = sessionRes?.data?.session

    if (!session) {
      throw Object.assign(new Error('Please sign in to generate captions.'), { status: 401 })
    }

    const expiresAt = session.expires_at ? session.expires_at * 1000 : 0
    const now = Date.now()
    if (expiresAt > 0 && now >= expiresAt - 30000) {
      const { data: refreshData, error: refreshErr } = await supabase.auth.refreshSession()
      if (!refreshErr && refreshData?.session) {
        session = refreshData.session
      }
    }

    if (!session?.access_token) {
      throw Object.assign(new Error('Your login session has expired. Please sign in again.'), { status: 401 })
    }

    return session.access_token
  }

  // Fetch Usage
  const fetchUsage = async () => {
    try {
      const token = await getValidAccessToken()
      const res = await fetch('/api/captions?action=usage', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success && data.data) {
        setUsage(data.data)
      }
    } catch (e) {
      console.warn('[Fetch Usage Notice]', e.message)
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

  // File Upload Handlers (Resetting old video state completely)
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
    setSegments([])
    setActiveSegmentId(null)
    setCurrentTime(0)
    setIsPlaying(false)

    const tempVideo = document.createElement('video')
    tempVideo.src = objectUrl
    tempVideo.onloadedmetadata = () => {
      const durationSeconds = Math.round(tempVideo.duration) || 15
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
      setEditorState(EDITOR_STATES.READY_TO_GENERATE)
    }
  }

  const handleRemoveVideo = () => {
    setSelectedFile(null)
    setVideoPreviewUrl(null)
    setVideoMetadata({ duration: 0, size: 0, name: '' })
    setValidationError('')
    setSegments([])
    setActiveSegmentId(null)
    setCurrentTime(0)
    setIsPlaying(false)
    setEditorState(EDITOR_STATES.UPLOAD)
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

    setEditorState(EDITOR_STATES.GENERATING)
    setCurrentStage(0)

    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev))
    }, 1200)

    try {
      let token = await getValidAccessToken()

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

      let res = await fetch('/api/captions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (res.status === 401) {
        const { supabase } = await import('../../utils/supabase')
        const { data: refreshData, error: refreshErr } = await supabase.auth.refreshSession()
        if (!refreshErr && refreshData?.session?.access_token) {
          token = refreshData.session.access_token
          res = await fetch('/api/captions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          })
        }
      }

      const json = await res.json().catch(() => ({}))
      clearInterval(interval)

      if (res.status === 401) {
        throw Object.assign(new Error('Your login session has expired. Please sign in again.'), { status: 401 })
      }
      if (res.status === 403) {
        throw Object.assign(new Error("You don't have permission to use this feature."), { status: 403 })
      }
      if (res.status === 402) {
        throw Object.assign(new Error(json.message || 'No caption credits remaining. Please top up.'), { status: 402 })
      }
      if (res.status === 429) {
        throw Object.assign(new Error('Too many requests. Please wait a moment and try again.'), { status: 429 })
      }
      if (!res.ok || !json.success) {
        throw Object.assign(
          new Error(json.message || 'Something went wrong while generating your caption. Your credit has not been charged.'),
          { status: res.status || 500 }
        )
      }

      const result = json.data
      setGenerationResult(result)
      const mainTxt = result.main_caption || result.hook || 'Ee video chusaka normal content anni boring anipisthayi 🔥'
      setCaptionText(mainTxt)
      setEditedCaptions({
        main_caption: result.main_caption || '',
        short_caption: result.short_caption || '',
        hook: result.hook || '',
        cta: result.cta || '',
        hashtags: Array.isArray(result.hashtags) ? result.hashtags : [],
      })

      // Convert generated main caption into real timed segments scaled to video duration
      const realDuration = videoMetadata.duration || 15
      let newSegs = []
      if (Array.isArray(result.segments) && result.segments.length > 0) {
        newSegs = result.segments.map((s, i) => {
          const startSec = parseTimeToSeconds(s.startTime)
          const endSec = parseTimeToSeconds(s.endTime)
          return {
            id: `seg_${i + 1}`,
            startTime: formatSecondsToTime(startSec),
            endTime: formatSecondsToTime(endSec),
            text: s.text || '',
          }
        })
      } else {
        newSegs = createTimedSegmentsFromText(result.main_caption || mainTxt, realDuration)
      }

      setSegments(newSegs)
      setActiveSegmentId(newSegs[0]?.id || null)
      setCurrentTime(0)
      fetchUsage()
      setEditorState(EDITOR_STATES.GENERATED)
      showToast('✨ Icon Tanglish Caption generated successfully!')
    } catch (err) {
      clearInterval(interval)
      setGenError(
        err.message || 'Something went wrong while generating your caption. Your credit has not been charged.'
      )
      setEditorState(EDITOR_STATES.ERROR)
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

  const handleCopyAll = () => {
    const fullText = `HOOK:\n${editedCaptions.hook}\n\nCAPTION:\n${editedCaptions.main_caption}\n\nSHORT:\n${editedCaptions.short_caption}\n\nCTA:\n${editedCaptions.cta}\n\nHASHTAGS:\n${editedCaptions.hashtags.join(' ')}`
    navigator.clipboard.writeText(fullText)
    showToast('✓ Copied complete caption suite to clipboard!')
  }

  const handleDownloadSrt = () => {
    const srtContent = generateSrt(segments)
    const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(videoMetadata.name || 'captions').replace(/\.[^/.]+$/, '')}.srt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('📥 Downloaded captions.srt file!')
  }

  const handleCopySrt = () => {
    const srtContent = generateSrt(segments)
    navigator.clipboard.writeText(srtContent)
    showToast('📋 Copied SRT subtitles to clipboard!')
  }

  // Segment operations
  const handleUpdateSegment = (id, fields) => {
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...fields } : s))
    )
  }

  const handleAddSegment = () => {
    const newId = `seg_${Date.now()}`
    const startSec = currentTime
    const endSec = Math.min(startSec + 3, videoMetadata.duration || startSec + 3)
    const newSeg = {
      id: newId,
      startTime: formatSecondsToTime(startSec),
      endTime: formatSecondsToTime(endSec),
      text: 'New Tanglish caption line...',
    }
    setSegments([...segments, newSeg])
    setActiveSegmentId(newId)
  }

  const handleDeleteSegment = (id) => {
    if (segments.length <= 1) return
    const nextSegs = segments.filter((s) => s.id !== id)
    setSegments(nextSegs)
    if (activeSegmentId === id) {
      setActiveSegmentId(nextSegs[0]?.id || null)
    }
  }

  return (
    <div className="min-h-screen bg-[#090514] text-text font-sans pb-16 selection:bg-primary selection:text-white">
      <Seo
        title="Icon Caption Editor | Icon Editz"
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

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 space-y-4">
        
        {/* COMPACT APPLICATION TOOLBAR HEADER */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#120c24]/90 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-text-muted">
              <span>ICON EDITZ</span>
              <FiChevronRight className="text-[9px]" />
              <span>AI TOOLS</span>
              <FiChevronRight className="text-[9px]" />
              <span className="text-primary font-bold">ICON CAPTION EDITOR</span>
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <FiZap className="text-primary shrink-0" size={18} /> Icon Caption Editor
              </h1>
              <span className="hidden md:inline text-xs text-text-muted">• Create powerful Telugu + English Tanglish captions for your videos</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isUserAdmin ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5">
                <span className="px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30 text-[9px] font-extrabold uppercase">
                  ADMIN
                </span>
                <span className="text-[11px] font-bold text-white">UNLIMITED FREE</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5">
                <span className="text-[10px] font-bold text-text-muted uppercase">CREDITS:</span>
                <span className="text-[11px] font-bold text-white">{usage.available_credits} / 30</span>
              </div>
            )}

            <Link
              to="/tools/tanglish-caption/history"
              className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition text-xs font-semibold flex items-center gap-1.5"
            >
              <FiClock size={14} /> History
            </Link>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* STEP 1: INITIAL CLEAN UPLOAD STATE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.UPLOAD && (
          <div className="w-full max-w-[760px] mx-auto mt-2 sm:mt-3">
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-purple text-white shadow-glow-purple">
                <FiUploadCloud size={28} />
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white">Upload your video</h2>
                <p className="mt-1 text-xs text-text-muted">
                  Drag & drop your short-form video to start generating Tanglish captions.
                </p>
              </div>

              {validationError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2 text-left">
                  <FiAlertCircle className="shrink-0 text-base" /> {validationError}
                </div>
              )}

              <div
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-white/15 hover:border-primary/50 rounded-2xl p-6 sm:p-8 cursor-pointer transition-all duration-300 bg-white/[0.02] hover:bg-white/[0.04]"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  accept="video/mp4,video/quicktime,video/webm"
                  className="hidden"
                />
                <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">
                  Drag & drop your video here
                </p>
                <p className="text-xs text-text-muted mt-1">or click to browse from device</p>
                
                <div className="mt-4 flex items-center justify-center gap-3 text-[10px] font-semibold text-text-muted uppercase tracking-wider">
                  <span>MP4 • MOV • WebM</span>
                  <span>•</span>
                  <span>Max 50 MB</span>
                  <span>•</span>
                  <span>Max 60 Seconds</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 2: VIDEO UPLOADED & READY TO GENERATE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.READY_TO_GENERATE && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mt-2 sm:mt-4 items-start">
            {/* Video Preview Box */}
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 shadow-2xl backdrop-blur-xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FiFilm className="text-primary" /> VIDEO PREVIEW
              </h3>

              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black aspect-video flex items-center justify-center">
                <video src={videoPreviewUrl} controls className="w-full h-full object-contain" />
              </div>

              <div className="p-3.5 rounded-2xl border border-white/10 bg-white/5 text-xs flex items-center justify-between">
                <div className="truncate pr-2">
                  <p className="font-bold text-white truncate">{videoMetadata.name}</p>
                  <p className="text-[11px] text-text-muted mt-0.5">{videoMetadata.size} MB • {formatSecondsToTime(videoMetadata.duration, false)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 text-[11px] font-bold text-white hover:bg-white/10 transition"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    className="p-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Settings & Generate Button */}
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 shadow-2xl backdrop-blur-xl space-y-5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FiSliders className="text-primary" /> CAPTION SETTINGS
              </h3>

              {/* CAPTION LANGUAGE SELECTOR */}
              <div>
                <label className="block text-xs font-bold text-white mb-2 uppercase tracking-wider">
                  CAPTION LANGUAGE (REQUIRED)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCaptionLanguage('Tanglish')}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      captionLanguage === 'Tanglish'
                        ? 'border-primary bg-gradient-to-r from-primary/25 to-purple-900/30 text-white shadow-glow-purple ring-1 ring-primary'
                        : 'border-white/10 bg-white/5 text-text-muted hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-extrabold text-xs text-white">
                        <span>🇮🇳 Tanglish</span>
                      </div>
                      <p className="text-[10px] text-text-muted mt-0.5 font-medium">Telugu + English (Roman)</p>
                    </div>
                    {captionLanguage === 'Tanglish' && <FiCheck className="text-primary text-base shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCaptionLanguage('English')}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      captionLanguage === 'English'
                        ? 'border-primary bg-gradient-to-r from-primary/25 to-purple-900/30 text-white shadow-glow-purple ring-1 ring-primary'
                        : 'border-white/10 bg-white/5 text-text-muted hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-extrabold text-xs text-white">
                        <span>🇬🇧 English</span>
                      </div>
                      <p className="text-[10px] text-text-muted mt-0.5 font-medium">Natural English Subtitles</p>
                    </div>
                    {captionLanguage === 'English' && <FiCheck className="text-primary text-base shrink-0" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-2">Platform</label>
                <div className="grid grid-cols-3 gap-2">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlatform(p.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        platform === p.id
                          ? 'border-primary bg-primary/20 text-white shadow-lg'
                          : 'border-white/10 bg-white/5 text-text-muted hover:text-white'
                      }`}
                    >
                      <span>{p.icon}</span>
                      <span className="truncate w-full text-center">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-2">Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3.5 py-2.5 text-xs font-semibold text-white outline-none"
                >
                  {CAPTION_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} — {s.desc}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Video Context (Optional)</label>
                <textarea
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  rows={2}
                  placeholder="e.g. Mass dialogue reel about friendship, editing process..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white outline-none focus:border-primary/50"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="w-full py-4 rounded-2xl bg-gradient-purple text-sm font-black text-white shadow-glow-purple hover:scale-[1.01] transition flex items-center justify-center gap-2"
                >
                  <FiZap /> {isUserAdmin ? '✨ Generate Caption (Unlimited)' : '✨ Generate Caption'}
                </button>
                {!isUserAdmin && (
                  <p className="text-[11px] text-text-muted text-center mt-2 font-medium">
                    1 AI credit will be used after successful generation.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 3: DEDICATED AI GENERATION / LOADING STATE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.GENERATING && (
          <div className="w-full max-w-[760px] mx-auto mt-2 sm:mt-4">
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-8 sm:p-10 text-center shadow-2xl backdrop-blur-xl space-y-6">
              <div className="relative flex h-16 w-16 items-center justify-center mx-auto">
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-purple text-white shadow-glow-purple">
                  <FiRefreshCw className="animate-spin text-xl" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-black text-white">Creating your caption</h3>
                <p className="mt-2 text-xs font-semibold text-primary animate-pulse">{STAGES[currentStage]}</p>
              </div>

              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-purple rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((currentStage + 1) / STAGES.length) * 100)}%` }}
                />
              </div>

              <p className="text-[11px] text-text-muted">This may take a few seconds while IconEditz AI analyzes your video.</p>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 4 & 5: SUCCESS CAPTION READY SUMMARY */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.GENERATED && generationResult && (
          <div className="w-full max-w-[900px] mx-auto mt-2 sm:mt-4">
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold flex items-center gap-1.5">
                    <FiCheckCircle /> CAPTION & SRT READY
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleDownloadSrt}
                    className="px-3.5 py-2 rounded-xl bg-gradient-purple text-xs font-extrabold text-white shadow-glow-purple hover:scale-105 transition flex items-center gap-1.5"
                  >
                    <FiDownload /> Download SRT
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySrt}
                    className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition flex items-center gap-1.5"
                  >
                    <FiCopy /> Copy SRT
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyAll}
                    className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition flex items-center gap-1.5"
                  >
                    <FiCopy /> Copy Social Caption
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegenConfirmOpen(true)}
                    className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition flex items-center gap-1.5"
                  >
                    <FiRefreshCw /> Regenerate
                  </button>
                </div>
              </div>

              {/* OUTPUT A: SOCIAL MEDIA POST CAPTION */}
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-primary tracking-wider">OUTPUT A — SOCIAL MEDIA POST CAPTION</span>
                  <span className="text-[10px] text-text-muted">For Instagram / Shorts Description</span>
                </div>

                <div className="p-4 rounded-2xl border border-white/10 bg-black/40 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-primary tracking-wider">MAIN CAPTION</span>
                  <p className="text-white text-sm leading-relaxed">{editedCaptions.main_caption}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-white/10 bg-black/40 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-primary tracking-wider">FIRST HOOK</span>
                    <p className="text-white font-semibold">{editedCaptions.hook}</p>
                  </div>

                  <div className="p-4 rounded-2xl border border-white/10 bg-black/40 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-primary tracking-wider">CALL TO ACTION (CTA)</span>
                    <p className="text-white font-semibold">{editedCaptions.cta}</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-white/10 bg-black/40 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase text-primary tracking-wider">HASHTAGS</span>
                  <div className="flex flex-wrap gap-2">
                    {editedCaptions.hashtags.map((tag, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-primary/20 text-primary border border-primary/30 text-xs font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* OUTPUT B: TIMED VIDEO SUBTITLES / SRT TRACK */}
              <div className="space-y-3 pt-2 border-t border-white/10 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-emerald-400 tracking-wider">OUTPUT B — TIMED VIDEO SUBTITLES / SRT TRACK ({segments.length} Segments)</span>
                  <span className="text-[10px] text-text-muted">Exact Audio Speech Timestamps</span>
                </div>

                <div className="p-4 rounded-2xl border border-white/10 bg-black/50 space-y-2.5 max-h-[220px] overflow-y-auto">
                  {segments.map((seg, idx) => (
                    <div key={seg.id || idx} className="flex items-start gap-3 p-2.5 rounded-xl border border-white/5 bg-white/[0.02]">
                      <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[11px] font-bold shrink-0">
                        {seg.startTime} → {seg.endTime}
                      </span>
                      <p className="text-xs font-medium text-white leading-relaxed">{seg.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* PRIMARY CTA TO OPEN FULL EDITOR */}
              <div className="pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditorState(EDITOR_STATES.EDITING)}
                  className="w-full py-4 rounded-2xl bg-gradient-purple text-sm font-black text-white shadow-glow-purple hover:scale-[1.01] transition flex items-center justify-center gap-2"
                >
                  <FiEdit3 /> ✨ Open Full Workspace Editor <FiArrowRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 6: FULL THREE-PANEL ICON CAPTION EDITOR WORKSPACE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.EDITING && (
          <div className="mt-2 sm:mt-4 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* PANEL 1: LEFT PRESETS & MEDIA (3 Columns) */}
              <div className="lg:col-span-3 space-y-6">
                <div className="p-5 rounded-3xl border border-white/10 bg-[#120c24]/90 shadow-2xl backdrop-blur-xl space-y-4">
                  <CaptionPresetsGrid
                    activePresetId={activePresetId}
                    onSelectPreset={handleSelectPreset}
                  />
                </div>
              </div>

              {/* PANEL 2: CENTER VIDEO & LIVE OVERLAY (5 Columns) */}
              <div className="lg:col-span-5 space-y-6">
                <CaptionVideoPreview
                  videoUrl={videoPreviewUrl}
                  videoRef={videoRef}
                  activeSegment={activeSegment}
                  styleConfig={styleConfig}
                  currentTime={currentTime}
                  duration={videoMetadata.duration}
                  isPlaying={isPlaying}
                  isMuted={isMuted}
                  onToggleMute={() => setIsMuted(!isMuted)}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={handleEnded}
                  onTogglePlay={handleTogglePlay}
                  onSeek={handleSeek}
                  onPrevSegment={handlePrevSegment}
                  onNextSegment={handleNextSegment}
                />
              </div>

              {/* PANEL 3: RIGHT STYLE & EFFECT CONTROLS (4 Columns) */}
              <div className="lg:col-span-4 space-y-6">
                <CaptionStylePanel
                  styleConfig={styleConfig}
                  onChangeStyle={(newConfig) => setStyleConfig(newConfig)}
                />
              </div>

            </div>

            {/* BOTTOM TIMELINE TRACK */}
            <div className="w-full">
              <CaptionTimeline
                segments={segments}
                activeSegmentId={activeSegmentId}
                currentTime={currentTime}
                duration={videoMetadata.duration}
                onSelectSegment={handleSelectSegment}
                onUpdateSegment={handleUpdateSegment}
                onAddSegment={handleAddSegment}
                onDeleteSegment={handleDeleteSegment}
              />
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* ERROR STATE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.ERROR && (
          <div className="w-full max-w-[760px] mx-auto mt-2 sm:mt-4">
            <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 sm:p-10 text-center shadow-2xl space-y-4">
              <FiAlertCircle className="mx-auto text-3xl text-rose-400" />
              <h3 className="text-lg font-bold text-white">Generation Failed</h3>
              <p className="text-xs text-rose-300">{genError}</p>
              <button
                type="button"
                onClick={() => setEditorState(EDITOR_STATES.READY_TO_GENERATE)}
                className="px-6 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

      </div>

      {/* REGENERATE CONFIRMATION MODAL */}
      {isRegenConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FiRefreshCw className="text-primary" /> Regenerate Tanglish Caption?
            </h3>
            <p className="text-xs text-text-muted">
              {isUserAdmin
                ? 'Regenerating will craft a fresh new caption suite (Unlimited Admin Access).'
                : 'This will use 1 caption credit from your balance.'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsRegenConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-bold text-text-muted hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setIsRegenConfirmOpen(false)
                  handleGenerate()
                }}
                className="px-5 py-2 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple"
              >
                Regenerate Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
