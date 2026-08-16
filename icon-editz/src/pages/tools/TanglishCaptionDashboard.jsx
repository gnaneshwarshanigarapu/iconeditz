// src/pages/tools/TanglishCaptionDashboard.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FiUploadCloud, FiCheck, FiCopy, FiRefreshCw, FiEdit3, 
  FiFilm, FiSliders, FiZap, FiTrash2, FiAlertCircle, FiClock,
  FiCheckCircle, FiInfo, FiChevronRight, FiSave, FiDownload,
  FiPlay, FiPause, FiArrowRight, FiEye, FiX, FiLayers
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import CaptionPricingModal from '../../components/tools/CaptionPricingModal'
import Seo from '../../components/Seo'

// Utilities
import {
  parseTimeToSeconds,
  formatSecondsToTime,
  generateSrt,
} from '../../utils/captionTiming'
import { extractAudioFromVideo } from '../../utils/audioExtractor'
import { exportVideoWithCaptions } from '../../utils/videoExporter'

// Sub-components
import CaptionPresetsGrid, { CAPTION_PRESETS } from '../../components/tools/caption/CaptionPresetsGrid'
import CaptionVideoPreview from '../../components/tools/caption/CaptionVideoPreview'
import CaptionStylePanel from '../../components/tools/caption/CaptionStylePanel'
import CaptionTimeline from '../../components/tools/caption/CaptionTimeline'

// State Machine Constants
const EDITOR_STATES = {
  UPLOAD: 'upload',             // Step 1 & 2: Upload & Language Selection
  GENERATING: 'generating',     // Step 3: Gemini AI Progress
  GENERATED: 'generated',       // Step 4: SRT & Social Caption Review
  EDITING: 'editing',           // Step 5: Full Workspace Caption Editor
  PREVIEW: 'preview',           // Step 6: Full Screen Live Video Preview
  EXPORTING: 'exporting',       // Step 7: Canvas Video Export Engine
  ERROR: 'error',               // Generation Error
}

const LANGUAGES = [
  { 
    id: 'tanglish', 
    name: 'Tanglish', 
    flag: '🇮🇳', 
    sub: 'Telugu + English',
    desc: 'Telugu speech in Latin characters with natural English tech terms' 
  },
  { 
    id: 'english', 
    name: 'English', 
    flag: '🇬🇧', 
    sub: 'Natural English',
    desc: 'Clear, natural English subtitles' 
  },
  { 
    id: 'telugu', 
    name: 'Telugu', 
    flag: 'తెలుగు', 
    sub: 'Native Telugu Script',
    desc: 'Subtitles in Telugu script Unicode (తెలుగు)' 
  },
]

const PLATFORMS = [
  { id: 'Instagram Reels', name: 'Instagram Reels', icon: '📸' },
  { id: 'YouTube Shorts', name: 'YouTube Shorts', icon: '▶️' },
  { id: 'Facebook Reels', name: 'Facebook Reels', icon: '📘' },
]

const CAPTION_STYLES = [
  { id: 'Mass', name: 'Mass', desc: 'Energetic punchy Telugu creator style' },
  { id: 'Trending', name: 'Trending', desc: 'Catchy viral internet trends' },
  { id: 'Funny', name: 'Funny', desc: 'Humorous Telugu comedy punchlines' },
  { id: 'Professional', name: 'Professional', desc: 'Polite clean business language' },
  { id: 'Emotional', name: 'Emotional', desc: 'Heartfelt deep thoughts' },
]

const STAGES = [
  'Analyzing video...',
  'Transcribing speech...',
  'Generating captions...',
  'Synchronizing timestamps...',
  'Preparing SRT...',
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

  // Media & Metadata State (Preserving source video)
  const [selectedFile, setSelectedFile] = useState(null)
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(null)
  const [videoMetadata, setVideoMetadata] = useState({ 
    duration: 0, 
    size: 0, 
    name: '',
    width: 1080,
    height: 1920,
    aspectRatio: '9:16'
  })
  const [validationError, setValidationError] = useState('')

  // Language & Settings State (Default: Tanglish)
  const [captionLanguage, setCaptionLanguage] = useState('tanglish')
  const [spokenLanguage, setSpokenLanguage] = useState('Telugu')
  const [platform, setPlatform] = useState('Instagram Reels')
  const [style, setStyle] = useState('Mass')
  const [videoDescription, setVideoDescription] = useState('')
  
  // Style & Preset Config
  const [activePresetId, setActivePresetId] = useState('icon_bold')
  const [styleConfig, setStyleConfig] = useState(CAPTION_PRESETS[0].config)

  // Generation & Results State
  const [currentStage, setCurrentStage] = useState(0)
  const [generationResult, setGenerationResult] = useState(null)
  const [editedCaptions, setEditedCaptions] = useState({
    main_caption: '',
    short_caption: '',
    hook: '',
    cta: '',
    hashtags: [],
  })

  // Segments State (Single Source of Truth)
  const [segments, setSegments] = useState([])
  const [activeSegmentId, setActiveSegmentId] = useState(null)

  // Export Progress State
  const [exportProgress, setExportProgress] = useState(0)
  const [exportedVideoUrl, setExportedVideoUrl] = useState(null)

  // Video Controls & Time Sync
  const videoRef = useRef(null)
  const previewVideoRef = useRef(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  // Feedback & Toast
  const [toastMessage, setToastMessage] = useState('')
  const [genError, setGenError] = useState('')
  const [isRegenConfirmOpen, setIsRegenConfirmOpen] = useState(false)

  const fileInputRef = useRef(null)

  // Active segment calculation based on currentTime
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

  // Sync activeSegmentId when video plays
  useEffect(() => {
    if (activeSegment && activeSegment.id !== activeSegmentId) {
      setActiveSegmentId(activeSegment.id)
    }
  }, [activeSegment, activeSegmentId])

  // Video Time Update Listener
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const ct = videoRef.current.currentTime
      const dur = videoRef.current.duration || videoMetadata.duration || 0
      setCurrentTime(ct)
      if (dur > 0 && Math.abs(dur - videoMetadata.duration) > 0.5) {
        setVideoMetadata((prev) => ({ ...prev, duration: Math.round(dur * 10) / 10 }))
      }
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = Math.round(videoRef.current.duration * 10) / 10 || 0
      const w = videoRef.current.videoWidth || 1080
      const h = videoRef.current.videoHeight || 1920
      const aspect = w < h ? '9:16' : w === h ? '1:1' : '16:9'
      setVideoMetadata((prev) => ({ 
        ...prev, 
        duration: dur,
        width: w,
        height: h,
        aspectRatio: aspect
      }))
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

  // Token authentication helper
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

  // Presets selection
  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id)
    setStyleConfig(preset.config)
    showToast(`✓ Applied ${preset.name} style preset!`)
  }

  // File Upload Handling & Metadata Inspection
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
      const durationSeconds = Math.round(tempVideo.duration * 10) / 10 || 15
      if (durationSeconds > 60) {
        setValidationError('Video duration exceeds maximum limit of 60 seconds.')
        setSelectedFile(null)
        setVideoPreviewUrl(null)
        return
      }
      const w = tempVideo.videoWidth || 1080
      const h = tempVideo.videoHeight || 1920
      const aspect = w < h ? '9:16' : w === h ? '1:1' : '16:9'

      setVideoMetadata({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1),
        duration: durationSeconds,
        width: w,
        height: h,
        aspectRatio: aspect,
      })
    }
  }

  const handleRemoveVideo = () => {
    setSelectedFile(null)
    setVideoPreviewUrl(null)
    setVideoMetadata({ duration: 0, size: 0, name: '', width: 1080, height: 1920, aspectRatio: '9:16' })
    setValidationError('')
    setSegments([])
    setActiveSegmentId(null)
    setCurrentTime(0)
    setIsPlaying(false)
    setEditorState(EDITOR_STATES.UPLOAD)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // STEP 3: GEMINI AI GENERATION WITH AUDIO EXTRACTION
  const handleGenerate = async () => {
    setValidationError('')
    setGenError('')

    if (!selectedFile) {
      setValidationError('Please upload a video file to generate captions.')
      return
    }

    if (!isUserAdmin && usage.available_credits <= 0) {
      setIsPricingOpen(true)
      return
    }

    setEditorState(EDITOR_STATES.GENERATING)
    setCurrentStage(0)

    const stageInterval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev))
    }, 2500)

    try {
      // 1. Extract audio from video file in browser
      setCurrentStage(0) // "Analyzing video..."
      const audioDataObj = await extractAudioFromVideo(selectedFile)

      setCurrentStage(1) // "Transcribing speech..."
      let token = await getValidAccessToken()

      const payload = {
        video_name: videoMetadata.name || 'uploaded-reel.mp4',
        video_size: selectedFile.size,
        video_duration: videoMetadata.duration,
        platform,
        style,
        spoken_language: spokenLanguage,
        caption_language: captionLanguage,
        video_description: videoDescription,
        audio_data: audioDataObj.base64Data,
        audio_mime_type: audioDataObj.mimeType,
      }

      setCurrentStage(2) // "Generating captions..."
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
      clearInterval(stageInterval)

      if (!res.ok || !json.success) {
        throw Object.assign(
          new Error(json.message || 'Caption generation failed. Could not process video audio with Gemini AI.'),
          { status: res.status || 500 }
        )
      }

      setCurrentStage(3) // "Synchronizing timestamps..."
      const result = json.data
      setGenerationResult(result)

      setEditedCaptions({
        main_caption: result.main_caption || '',
        short_caption: result.short_caption || '',
        hook: result.hook || '',
        cta: result.cta || '',
        hashtags: Array.isArray(result.hashtags) ? result.hashtags : [],
      })

      // Standardize timestamped segments directly from speech
      const rawSegs = result.segments || result.timed_subtitles || []
      if (!Array.isArray(rawSegs) || rawSegs.length === 0) {
        throw new Error('Caption generation failed. No speech segments detected in audio.')
      }

      const formattedSegs = rawSegs.map((s, i) => {
        const startSec = typeof s.startTime === 'number' ? s.startTime : parseTimeToSeconds(s.startTime)
        const endSec = typeof s.endTime === 'number' ? s.endTime : parseTimeToSeconds(s.endTime)
        return {
          id: `seg_${s.id || i + 1}`,
          startTime: formatSecondsToTime(startSec),
          endTime: formatSecondsToTime(endSec),
          startTimeSeconds: startSec,
          endTimeSeconds: endSec,
          text: (s.text || '').trim(),
        }
      })

      setCurrentStage(4) // "Preparing SRT..."
      setSegments(formattedSegs)
      setActiveSegmentId(formattedSegs[0]?.id || null)
      setCurrentTime(0)
      fetchUsage()
      setEditorState(EDITOR_STATES.GENERATED)
      showToast('✨ Icon Caption & SRT generated successfully!')
    } catch (err) {
      clearInterval(stageInterval)
      console.error('[Generate Error]', err)
      setGenError(err.message || 'Caption generation failed. Please try again.')
      setEditorState(EDITOR_STATES.ERROR)
    }
  }

  // STEP 7: REAL CANVAS VIDEO EXPORT ENGINE
  const handleExportVideo = async () => {
    if (!selectedFile && !videoPreviewUrl) {
      showToast('⚠️ No video source available to export.')
      return
    }

    setEditorState(EDITOR_STATES.EXPORTING)
    setExportProgress(0)

    try {
      const blob = await exportVideoWithCaptions({
        videoFile: selectedFile,
        videoUrl: videoPreviewUrl,
        segments: segments,
        styleConfig: styleConfig,
        targetWidth: videoMetadata.width || 1080,
        targetHeight: videoMetadata.height || 1920,
        onProgress: (percent) => setExportProgress(percent),
      })

      const url = URL.createObjectURL(blob)
      setExportedVideoUrl(url)

      // Trigger automatic browser download of burned-in video file
      const a = document.createElement('a')
      a.href = url
      a.download = `icon-caption-${(videoMetadata.name || 'video').replace(/\.[^/.]+$/, '')}.mp4`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)

      showToast('🎉 Video exported & downloaded successfully with burned-in captions!')
      setEditorState(EDITOR_STATES.EDITING)
    } catch (err) {
      console.error('[Export Error]', err)
      showToast(`❌ Video export failed: ${err.message}`)
      setEditorState(EDITOR_STATES.EDITING)
    }
  }

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleCopySocialCaption = () => {
    const fullText = `${editedCaptions.main_caption}\n\n${editedCaptions.hashtags.join(' ')}`
    navigator.clipboard.writeText(fullText)
    showToast('✓ Copied social media caption to clipboard!')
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
    showToast('📥 Downloaded SRT subtitles file!')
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
      text: 'New caption line...',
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
        description="Rebuild short videos with automatic Gemini AI captions, real timestamped SRT, word animations and video export with Icon Editz."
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
        
        {/* BRANDING TOOLBAR HEADER */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#120c24]/90 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-text-muted">
              <span>ICON EDITZ</span>
              <FiChevronRight className="text-[9px]" />
              <span>AI PIPELINE</span>
              <FiChevronRight className="text-[9px]" />
              <span className="text-primary font-bold">ICON CAPTION EDITOR</span>
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <FiZap className="text-primary shrink-0" size={18} /> ICON CAPTION EDITOR
              </h1>
              <span className="hidden md:inline text-xs text-text-muted">• Gemini AI Real Speech Transcription & SRT Subtitles</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isUserAdmin ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5">
                <span className="px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30 text-[9px] font-extrabold uppercase">
                  ADMIN
                </span>
                <span className="text-[11px] font-bold text-white">UNLIMITED ACCESS</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5">
                <span className="text-[10px] font-bold text-text-muted uppercase">CREDITS:</span>
                <span className="text-[11px] font-bold text-white">{usage.available_credits} AVAILABLE</span>
              </div>
            )}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* STEP 1 & STEP 2: UPLOAD VIDEO & CHOOSE LANGUAGE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.UPLOAD && (
          <div className="w-full max-w-4xl mx-auto space-y-6 mt-2 sm:mt-4">
            
            {/* Upload Box */}
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-purple text-white shadow-glow-purple">
                <FiUploadCloud size={28} />
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white">STEP 1 — UPLOAD VIDEO</h2>
                <p className="mt-1 text-xs text-text-muted">
                  Upload your video to extract actual spoken audio for Gemini AI transcription.
                </p>
              </div>

              {validationError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2 text-left">
                  <FiAlertCircle className="shrink-0 text-base" /> {validationError}
                </div>
              )}

              {!selectedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="group border-2 border-dashed border-white/15 hover:border-primary/50 rounded-2xl p-8 cursor-pointer transition-all duration-300 bg-white/[0.02] hover:bg-white/[0.04]"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    accept="video/mp4,video/quicktime,video/webm"
                    className="hidden"
                  />
                  <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">
                    Click or Drag & Drop Video File
                  </p>
                  <p className="text-xs text-text-muted mt-1">Supports MP4, MOV, WebM (Max 50 MB, Max 60 Seconds)</p>
                </div>
              ) : (
                /* Small Video Preview Box displaying metadata */
                <div className="p-4 rounded-2xl border border-white/10 bg-white/5 space-y-4 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                      <FiFilm className="text-primary" /> VIDEO PREVIEW ({videoMetadata.aspectRatio})
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="px-3 py-1 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/30 transition flex items-center gap-1"
                    >
                      <FiTrash2 size={12} /> Remove
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-32 h-44 rounded-xl overflow-hidden border border-white/10 bg-black flex items-center justify-center shrink-0">
                      <video src={videoPreviewUrl} className="w-full h-full object-contain" />
                    </div>
                    <div className="space-y-2 text-xs flex-1">
                      <p className="font-extrabold text-white text-sm truncate">{videoMetadata.name}</p>
                      <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1 font-mono text-[11px] text-text-muted">
                        <p><strong className="text-white">Duration:</strong> {videoMetadata.duration} sec</p>
                        <p><strong className="text-white">Resolution:</strong> {videoMetadata.width} × {videoMetadata.height}</p>
                        <p><strong className="text-white">Aspect Ratio:</strong> {videoMetadata.aspectRatio}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* STEP 2: LANGUAGE SELECTION */}
            {selectedFile && (
              <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-5">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <FiSliders className="text-primary" /> STEP 2 — CHOOSE CAPTION LANGUAGE
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {LANGUAGES.map((lang) => {
                    const isSelected = captionLanguage === lang.id
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setCaptionLanguage(lang.id)}
                        className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between space-y-2 ${
                          isSelected
                            ? 'border-primary bg-gradient-to-r from-primary/25 to-purple-900/30 text-white shadow-glow-purple ring-1 ring-primary'
                            : 'border-white/10 bg-white/5 text-text-muted hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-black text-sm text-white flex items-center gap-2">
                            <span>{lang.flag}</span> {lang.name}
                          </span>
                          {isSelected && <FiCheck className="text-primary text-lg" />}
                        </div>
                        <p className="text-[11px] font-semibold text-primary">{lang.sub}</p>
                        <p className="text-[10px] text-text-muted leading-relaxed">{lang.desc}</p>
                      </button>
                    )
                  })}
                </div>

                <div className="pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="w-full py-4 rounded-2xl bg-gradient-purple text-sm font-black text-white shadow-glow-purple hover:scale-[1.01] transition flex items-center justify-center gap-2"
                  >
                    <FiZap /> ✨ Generate Captions (Gemini AI)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 3: GEMINI AI GENERATION PROGRESS */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.GENERATING && (
          <div className="w-full max-w-[760px] mx-auto mt-4 sm:mt-8">
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-8 sm:p-10 text-center shadow-2xl backdrop-blur-xl space-y-6">
              <div className="relative flex h-16 w-16 items-center justify-center mx-auto">
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-purple text-white shadow-glow-purple">
                  <FiRefreshCw className="animate-spin text-xl" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-black text-white">STEP 3 — GEMINI AI TRANSCRIBING AUDIO</h3>
                <p className="mt-2 text-xs font-extrabold text-primary animate-pulse">{STAGES[currentStage]}</p>
              </div>

              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-purple rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((currentStage + 1) / STAGES.length) * 100)}%` }}
                />
              </div>

              <p className="text-[11px] text-text-muted">
                Extracting audio speech and aligning precise timestamps using Gemini AI.
              </p>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 4: REVIEW SRT & SOCIAL CAPTION OUTPUT */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.GENERATED && (
          <div className="w-full max-w-4xl mx-auto mt-4 space-y-6">
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold flex items-center gap-1.5 w-fit">
                  <FiCheckCircle /> STEP 4 — REAL TIMESTAMPED SRT READY
                </span>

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
                </div>
              </div>

              {/* OUTPUT A: SOCIAL MEDIA POST CAPTION */}
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-primary tracking-wider">OUTPUT A — SOCIAL POST CAPTION</span>
                  <button
                    type="button"
                    onClick={handleCopySocialCaption}
                    className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <FiCopy /> Copy Social Post Text
                  </button>
                </div>
                <div className="p-4 rounded-2xl border border-white/10 bg-black/40 space-y-2">
                  <p className="text-white text-xs leading-relaxed">{editedCaptions.main_caption}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {editedCaptions.hashtags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-bold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* OUTPUT B: TIMED VIDEO SUBTITLES / SRT TRACK */}
              <div className="space-y-3 pt-3 border-t border-white/10 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-emerald-400 tracking-wider">
                    OUTPUT B — TIMED VIDEO SUBTITLES / SRT ({segments.length} Segments)
                  </span>
                  <span className="text-[10px] text-text-muted">Speech Audio Timestamps</span>
                </div>

                <div className="p-4 rounded-2xl border border-white/10 bg-black/50 space-y-2 max-h-[240px] overflow-y-auto custom-scrollbar">
                  {segments.map((seg, idx) => (
                    <div key={seg.id || idx} className="flex items-start gap-3 p-2.5 rounded-xl border border-white/5 bg-white/[0.02]">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[11px] font-bold shrink-0">
                        {seg.startTime} → {seg.endTime}
                      </span>
                      <p className="text-xs font-medium text-white leading-relaxed">{seg.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ACTION BUTTON TO OPEN WORKSPACE EDITOR */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setEditorState(EDITOR_STATES.EDITING)}
                  className="w-full py-4 rounded-2xl bg-gradient-purple text-sm font-black text-white shadow-glow-purple hover:scale-[1.01] transition flex items-center justify-center gap-2"
                >
                  <FiEdit3 /> STEP 5 — OPEN FULL CAPTION EDITOR WORKSPACE <FiArrowRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 5: FULL CAPTION EDITOR WORKSPACE & TIMELINE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.EDITING && (
          <div className="mt-4 space-y-6">
            
            {/* WORKSPACE HEADER BAR */}
            <div className="flex items-center justify-between p-4 rounded-2xl border border-white/10 bg-[#120c24]/90 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-primary/20 text-primary border border-primary/30 text-xs font-extrabold">
                  STEP 5 & 6 — WORKSPACE EDITOR
                </span>
                <span className="text-xs font-bold text-white truncate max-w-xs">{videoMetadata.name}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorState(EDITOR_STATES.PREVIEW)}
                  className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition flex items-center gap-1.5"
                >
                  <FiEye /> STEP 6 — PREVIEW
                </button>
                <button
                  type="button"
                  onClick={handleExportVideo}
                  className="px-5 py-2 rounded-xl bg-gradient-purple text-xs font-black text-white shadow-glow-purple hover:scale-105 transition flex items-center gap-1.5"
                >
                  <FiDownload /> STEP 7 — EXPORT VIDEO
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* PANEL 1: PRESETS (3 Cols) */}
              <div className="lg:col-span-3">
                <div className="p-5 rounded-3xl border border-white/10 bg-[#120c24]/90 shadow-2xl backdrop-blur-xl">
                  <CaptionPresetsGrid
                    activePresetId={activePresetId}
                    onSelectPreset={handleSelectPreset}
                  />
                </div>
              </div>

              {/* PANEL 2: LIVE VIDEO PREVIEW & CAPTION OVERLAY (5 Cols) */}
              <div className="lg:col-span-5">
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

              {/* PANEL 3: STYLE & ANIMATION CONTROLS (4 Cols) */}
              <div className="lg:col-span-4">
                <CaptionStylePanel
                  styleConfig={styleConfig}
                  onChangeStyle={(newConfig) => setStyleConfig(newConfig)}
                />
              </div>

            </div>

            {/* BOTTOM TIMELINE & SEGMENTS EDITOR */}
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
        {/* STEP 6: FULL SCREEN LIVE PREVIEW MODAL */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.PREVIEW && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4 text-center">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <FiEye className="text-primary" /> LIVE VIDEO PREVIEW
                </h3>
                <button
                  type="button"
                  onClick={() => setEditorState(EDITOR_STATES.EDITING)}
                  className="p-1.5 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10"
                >
                  <FiX size={18} />
                </button>
              </div>

              <div className="w-full">
                <CaptionVideoPreview
                  videoUrl={videoPreviewUrl}
                  videoRef={previewVideoRef}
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
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditorState(EDITOR_STATES.EDITING)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-bold text-white hover:bg-white/10"
                >
                  Back to Editor
                </button>
                <button
                  type="button"
                  onClick={handleExportVideo}
                  className="px-5 py-2 rounded-xl bg-gradient-purple text-xs font-black text-white shadow-glow-purple"
                >
                  Export Video Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 7: EXPORTING PROGRESS SCREEN */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.EXPORTING && (
          <div className="w-full max-w-[760px] mx-auto mt-8">
            <div className="rounded-3xl border border-white/10 bg-[#120c24]/90 p-10 text-center shadow-2xl backdrop-blur-xl space-y-6">
              <div className="flex h-16 w-16 items-center justify-center mx-auto rounded-2xl bg-gradient-purple text-white shadow-glow-purple">
                <FiRefreshCw className="animate-spin text-2xl" />
              </div>

              <div>
                <h3 className="text-xl font-black text-white">STEP 7 — RENDERING & EXPORTING VIDEO</h3>
                <p className="mt-2 text-xs font-extrabold text-primary">Burning captions & animations onto video frame...</p>
              </div>

              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-purple rounded-full transition-all duration-300"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>

              <p className="text-sm font-mono font-bold text-white">{exportProgress}% Completed</p>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* ERROR STATE */}
        {/* ==================================================================== */}
        {editorState === EDITOR_STATES.ERROR && (
          <div className="w-full max-w-[760px] mx-auto mt-4">
            <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 text-center shadow-2xl space-y-4">
              <FiAlertCircle className="mx-auto text-4xl text-rose-400" />
              <h3 className="text-lg font-bold text-white">Caption generation failed</h3>
              <p className="text-xs text-rose-300">{genError}</p>
              <button
                type="button"
                onClick={() => setEditorState(EDITOR_STATES.UPLOAD)}
                className="px-6 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition"
              >
                Retry
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
