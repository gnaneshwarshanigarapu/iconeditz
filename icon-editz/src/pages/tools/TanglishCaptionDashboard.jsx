// src/pages/tools/TanglishCaptionDashboard.jsx
import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FiUploadCloud, FiCheck, FiCopy, FiRefreshCw, FiEdit3, 
  FiFilm, FiSliders, FiZap, FiTrash2, FiAlertCircle, FiClock
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import CaptionPricingModal from '../../components/tools/CaptionPricingModal'
import Seo from '../../components/Seo'

const SPOKEN_LANGUAGES = ['Telugu', 'English', 'Telugu + English', 'Hindi', 'Hinglish', 'Other']
const CAPTION_LANGUAGES = [
  { id: 'Tanglish', name: 'Tanglish', desc: 'Romanized Telugu + Natural English (Default)' },
  { id: 'English', name: 'English', desc: 'Clean English captions' },
  { id: 'Telugu Unicode', name: 'Telugu Unicode', desc: 'Telugu script (తెలుగు)' },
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
  { id: 'Motivational', name: 'Motivational', desc: 'Inspiring life quotes' },
  { id: 'Attitude', name: 'Attitude', desc: 'Bold swagger Telugu quotes' },
  { id: 'Love', name: 'Love', desc: 'Romantic and emotional feelings' },
  { id: 'Professional', name: 'Professional', desc: 'Polite clean business language' },
  { id: 'Emotional', name: 'Emotional', desc: 'Heartfelt deep thoughts' },
  { id: 'Village', name: 'Village', desc: 'Authentic local slang vibes' },
  { id: 'Product', name: 'Product', desc: 'Ecommerce & showcase promo' },
]

const STAGES = [
  'Preparing your video...',
  'Transcribing audio speech...',
  'Analyzing video context...',
  'Generating Tanglish caption...',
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
  const [videoMetadata, setVideoMetadata] = useState({ duration: 0, size: 0, name: '' })
  const [validationError, setValidationError] = useState('')

  // Settings state
  const [spokenLanguage, setSpokenLanguage] = useState('Telugu')
  const [captionLanguage, setCaptionLanguage] = useState('Tanglish')
  const [platform, setPlatform] = useState('Instagram Reels')
  const [style, setStyle] = useState('Mass')
  const [includeEmojis, setIncludeEmojis] = useState(true)
  const [includeHashtags, setIncludeHashtags] = useState(true)
  const [videoDescription, setVideoDescription] = useState('')

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentStage, setCurrentStage] = useState(0)
  const [generationResult, setGenerationResult] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [genError, setGenError] = useState('')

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
  }, [user])

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Handle File Selection
  const handleFileChange = (file) => {
    setValidationError('')
    setGenError('')
    if (!file) return

    // Extension & MIME check
    const validFormats = ['video/mp4', 'video/quicktime', 'video/webm']
    const ext = file.name.split('.').pop().toLowerCase()
    if (!validFormats.includes(file.type) && !['mp4', 'mov', 'webm'].includes(ext)) {
      setValidationError('This video format is not supported. Please upload MP4, MOV, or WebM.')
      return
    }

    // Size check (max 50 MB)
    if (file.size > 50 * 1024 * 1024) {
      setValidationError('Video must be smaller than 50 MB.')
      return
    }

    // Create preview URL and inspect duration
    const url = URL.createObjectURL(file)
    const tempVideo = document.createElement('video')
    tempVideo.preload = 'metadata'
    tempVideo.src = url

    tempVideo.onloadedmetadata = () => {
      if (tempVideo.duration > 60) {
        setValidationError('Video must be 60 seconds or shorter.')
        URL.revokeObjectURL(url)
        return
      }
      setSelectedFile(file)
      setVideoPreviewUrl(url)
      setVideoMetadata({
        duration: Math.round(tempVideo.duration),
        size: (file.size / (1024 * 1024)).toFixed(1),
        name: file.name,
      })
    }

    tempVideo.onerror = () => {
      setValidationError('Failed to inspect video metadata. Please check the file.')
      URL.revokeObjectURL(url)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }

  const handleRemoveFile = () => {
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl)
    setSelectedFile(null)
    setVideoPreviewUrl(null)
    setVideoMetadata({ duration: 0, size: 0, name: '' })
    setValidationError('')
  }

  // Generate Action
  const handleGenerate = async () => {
    if (!user) {
      showToast('Please sign in to generate captions.')
      navigate('/login')
      return
    }

    if (!selectedFile && !videoDescription) {
      setValidationError('Please upload a video or provide a short video description.')
      return
    }

    if (!isUserAdmin && usage.available_credits <= 0) {
      setIsPricingOpen(true)
      return
    }

    setIsGenerating(true)
    setGenError('')
    setCurrentStage(0)

    // Stage progression animation interval
    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev))
    }, 1500)

    try {
      const token = (await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token

      const payload = {
        video_name: videoMetadata.name || 'uploaded-reel.mp4',
        video_size: selectedFile ? selectedFile.size : 10 * 1024 * 1024,
        video_duration: videoMetadata.duration || 30,
        platform,
        style,
        spoken_language: spokenLanguage,
        caption_language: captionLanguage,
        video_description: videoDescription || `A ${style} ${platform} video in ${spokenLanguage}`,
        idempotency_key: crypto.randomUUID(),
      }

      const res = await fetch('/api/captions?route=captions/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      clearInterval(interval)

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Generation failed.')
      }

      setGenerationResult(data.data)
      fetchUsage() // Refresh remaining credits
      showToast('Tanglish Caption generated successfully!')
    } catch (err) {
      clearInterval(interval)
      setGenError(err.message || 'Something went wrong while generating your caption. Your credit has not been charged.')
      fetchUsage()
    } finally {
      setIsGenerating(false)
    }
  }

  // Copy helpers
  const copyText = (text, label) => {
    navigator.clipboard.writeText(text)
    showToast(`${label} copied!`)
  }

  const copyAll = () => {
    if (!generationResult) return
    const hashtagsText = Array.isArray(generationResult.hashtags)
      ? generationResult.hashtags.join(' ')
      : generationResult.hashtags || ''

    const combined = `${generationResult.hook}\n\n${generationResult.main_caption}\n\n${generationResult.cta}\n\n${hashtagsText}`
    navigator.clipboard.writeText(combined)
    showToast('Full caption copied!')
  }

  return (
    <div className="min-h-screen bg-background text-text pt-24 pb-16 px-4 sm:px-6 lg:px-12">
      <Seo
        title="AI Tanglish Caption Generator | Telugu + English Captions | IconEditz"
        description="Create engaging Telugu + English Tanglish captions for Instagram Reels, YouTube Shorts and social media videos with IconEditz AI."
        keywords="Tanglish caption generator, Telugu reels caption, Telugu English caption, AI video captions, IconEditz"
        canonical="https://iconeditz.com/tools/tanglish-caption"
      />

      {/* Toast popup */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 rounded-2xl bg-gradient-purple px-5 py-3 text-sm font-semibold text-white shadow-glow-purple flex items-center gap-2"
          >
            <FiCheck size={18} /> {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-10">
        {/* TOP BAR & CREDITS HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 p-6 rounded-3xl border border-primary/20 bg-surface/80 backdrop-blur-xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-2">
              <FiZap /> Natural Telugu + English
            </div>
            <h1 className="text-3xl font-extrabold text-white">AI Tanglish Caption Generator</h1>
            <p className="text-sm text-text-muted mt-1">
              Create engaging Romanized Telugu + English Tanglish captions for Reels, Shorts & social videos.
            </p>
          </div>

          {/* Credits Box */}
          {isUserAdmin ? (
            <div className="flex items-center gap-4 p-4 rounded-2xl border border-primary/30 bg-primary/10">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 rounded bg-gradient-purple text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    ADMIN
                  </span>
                  <span className="text-[11px] text-primary font-semibold">Unlimited Access</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-extrabold text-white">Free Unlimited</span>
                </div>
              </div>

              <Link
                to="/tools/tanglish-caption/history"
                className="p-2.5 rounded-xl border border-primary/30 text-white hover:bg-white/5 transition text-xs font-semibold flex items-center gap-1"
                title="View History"
              >
                <FiClock size={16} />
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-4 p-4 rounded-2xl border border-white/10 bg-background/80">
              <div>
                <p className="text-xs text-text-muted uppercase font-semibold">AI Caption Credits</p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-extrabold text-white">{usage.available_credits}</span>
                  <span className="text-xs text-text-muted">remaining</span>
                </div>
              </div>

              <button
                onClick={() => setIsPricingOpen(true)}
                className="px-4 py-2 rounded-xl bg-gradient-purple text-xs font-bold text-white transition hover:shadow-glow-purple flex items-center gap-1.5"
              >
                <FiZap /> Top Up
              </button>

              <Link
                to="/tools/tanglish-caption/history"
                className="p-2.5 rounded-xl border border-primary/30 text-white hover:bg-white/5 transition text-xs font-semibold flex items-center gap-1"
                title="View History"
              >
                <FiClock size={16} />
              </Link>
            </div>
          )}
        </div>

        {/* MAIN UPLOAD & MEDIA PREPARATION WORKFLOW */}
        {!generationResult ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN: UPLOAD & PREVIEW */}
            <div className="lg:col-span-6 space-y-6">
              <div className="p-6 rounded-3xl border border-primary/20 bg-surface/90 backdrop-blur-xl space-y-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiFilm className="text-primary" /> Upload Your Video
                </h2>

                {!selectedFile ? (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer border-2 border-dashed border-primary/30 hover:border-primary rounded-2xl p-8 text-center bg-background/50 hover:bg-surface-hover transition-all space-y-4"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => handleFileChange(e.target.files[0])}
                      accept="video/mp4,video/quicktime,video/webm"
                      className="hidden"
                    />
                    <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto text-3xl">
                      <FiUploadCloud />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-white">Drag & drop your video here</p>
                      <p className="text-xs text-text-muted mt-1">or browse files from your device</p>
                    </div>
                    <div className="inline-block px-3 py-1 rounded-full bg-surface border border-white/10 text-[11px] text-text-muted">
                      MP4, MOV, WebM • Max 50 MB • Max 60 seconds
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative rounded-2xl overflow-hidden bg-black border border-white/10 aspect-[9/16] max-h-96 mx-auto flex items-center justify-center">
                      <video src={videoPreviewUrl} controls className="w-full h-full object-contain" />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-white/10 text-xs">
                      <div>
                        <p className="font-semibold text-white truncate max-w-xs">{videoMetadata.name}</p>
                        <p className="text-text-muted mt-0.5">
                          {videoMetadata.size} MB • {videoMetadata.duration} seconds
                        </p>
                      </div>
                      <button
                        onClick={handleRemoveFile}
                        className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {validationError && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                    <FiAlertCircle className="flex-shrink-0" /> {validationError}
                  </div>
                )}

                {/* Optional description input */}
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-2">
                    Video Context / Topic (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={videoDescription}
                    onChange={(e) => setVideoDescription(e.target.value)}
                    placeholder="E.g., Talking about job resigning experience in funny way..."
                    className="w-full rounded-xl border border-primary/20 bg-background px-4 py-3 text-xs text-white outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PREPARE MEDIA SETTINGS */}
            <div className="lg:col-span-6 space-y-6">
              <div className="p-6 rounded-3xl border border-primary/20 bg-surface/90 backdrop-blur-xl space-y-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiSliders className="text-primary" /> Prepare Your Media
                </h2>

                {/* Spoken Language */}
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-2">
                    What language is spoken?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {SPOKEN_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setSpokenLanguage(lang)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                          spokenLanguage === lang
                            ? 'bg-primary/20 border-primary text-white shadow-glow-purple'
                            : 'border-white/10 bg-background text-text-muted hover:border-primary/40'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Caption Language Style */}
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-2">
                    Caption writing style
                  </label>
                  <div className="space-y-2">
                    {CAPTION_LANGUAGES.map((cl) => (
                      <button
                        key={cl.id}
                        type="button"
                        onClick={() => setCaptionLanguage(cl.id)}
                        className={`w-full p-3 rounded-xl text-left border transition flex items-center justify-between ${
                          captionLanguage === cl.id
                            ? 'bg-primary/20 border-primary text-white'
                            : 'border-white/10 bg-background text-text-muted hover:border-primary/40'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-white">{cl.name}</p>
                          <p className="text-[11px] text-text-muted">{cl.desc}</p>
                        </div>
                        {captionLanguage === cl.id && <FiCheck className="text-primary" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Platform Selector */}
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-2">
                    Select platform
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {PLATFORMS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPlatform(p.id)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                          platform === p.id
                            ? 'bg-primary/20 border-primary text-white'
                            : 'border-white/10 bg-background text-text-muted hover:border-primary/40'
                        }`}
                      >
                        <span>{p.icon}</span> <span>{p.name.split(' ')[1]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style Selector */}
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-2">
                    Select caption style
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {CAPTION_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStyle(st.id)}
                        className={`p-2.5 rounded-xl text-left border transition ${
                          style === st.id
                            ? 'bg-primary/20 border-primary text-white'
                            : 'border-white/10 bg-background text-text-muted hover:border-primary/40'
                        }`}
                      >
                        <p className="text-xs font-bold text-white">{st.name}</p>
                        <p className="text-[10px] text-text-muted truncate">{st.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggle Options */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-text-muted">
                    <input
                      type="checkbox"
                      checked={includeEmojis}
                      onChange={(e) => setIncludeEmojis(e.target.checked)}
                      className="rounded accent-primary"
                    />
                    Include Emojis
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-text-muted">
                    <input
                      type="checkbox"
                      checked={includeHashtags}
                      onChange={(e) => setIncludeHashtags(e.target.checked)}
                      className="rounded accent-primary"
                    />
                    Include Hashtags
                  </label>
                </div>

                {genError && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                    {genError}
                  </div>
                )}

                {/* GENERATE BUTTON */}
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerate}
                  className="w-full py-4 rounded-2xl bg-gradient-purple text-sm font-bold text-white transition-all shadow-glow-purple hover:shadow-glow-purple-lg disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <FiRefreshCw className="animate-spin" /> {STAGES[currentStage]}
                    </>
                  ) : (
                    <>
                      <FiZap /> {isUserAdmin ? 'Generate Tanglish Caption (Unlimited)' : 'Generate Tanglish Caption (1 Credit)'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* RESULT SCREEN */
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-3xl border border-primary/20 bg-surface/90 backdrop-blur-xl space-y-8 max-w-4xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-semibold uppercase">
                  Ready
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-2">Your Caption is Ready</h2>
                <p className="text-xs text-text-muted">
                  {platform} • {style} Style • {spokenLanguage} to {captionLanguage}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={copyAll}
                  className="px-4 py-2.5 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple hover:shadow-glow-purple-lg transition flex items-center gap-1.5"
                >
                  <FiCopy /> Copy All
                </button>
                <button
                  onClick={() => setGenerationResult(null)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-bold text-white hover:bg-white/5 transition flex items-center gap-1.5"
                >
                  <FiRefreshCw /> New Video
                </button>
              </div>
            </div>

            {/* SECTIONS */}
            <div className="space-y-6">
              {/* HOOK */}
              <div className="p-5 rounded-2xl bg-background/80 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-primary">
                  <span>HOOK LINE</span>
                  <button
                    onClick={() => copyText(generationResult.hook, 'Hook')}
                    className="p-1.5 rounded-lg hover:bg-primary/20 text-white transition flex items-center gap-1 text-[11px]"
                  >
                    <FiCopy /> Copy
                  </button>
                </div>
                <p className="text-base font-semibold text-white">{generationResult.hook}</p>
              </div>

              {/* MAIN CAPTION */}
              <div className="p-5 rounded-2xl bg-background/80 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-primary">
                  <span>MAIN TANGLISH CAPTION</span>
                  <button
                    onClick={() => copyText(generationResult.main_caption, 'Main Caption')}
                    className="p-1.5 rounded-lg hover:bg-primary/20 text-white transition flex items-center gap-1 text-[11px]"
                  >
                    <FiCopy /> Copy
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-white whitespace-pre-wrap">
                  {generationResult.main_caption}
                </p>
              </div>

              {/* SHORT CAPTION */}
              <div className="p-5 rounded-2xl bg-background/80 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-primary">
                  <span>SHORT CAPTION</span>
                  <button
                    onClick={() => copyText(generationResult.short_caption, 'Short Caption')}
                    className="p-1.5 rounded-lg hover:bg-primary/20 text-white transition flex items-center gap-1 text-[11px]"
                  >
                    <FiCopy /> Copy
                  </button>
                </div>
                <p className="text-xs text-text-muted">{generationResult.short_caption}</p>
              </div>

              {/* CTA */}
              <div className="p-5 rounded-2xl bg-background/80 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-primary">
                  <span>CALL TO ACTION (CTA)</span>
                  <button
                    onClick={() => copyText(generationResult.cta, 'CTA')}
                    className="p-1.5 rounded-lg hover:bg-primary/20 text-white transition flex items-center gap-1 text-[11px]"
                  >
                    <FiCopy /> Copy
                  </button>
                </div>
                <p className="text-xs text-white">{generationResult.cta}</p>
              </div>

              {/* HASHTAGS */}
              <div className="p-5 rounded-2xl bg-background/80 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-primary">
                  <span>HASHTAGS</span>
                  <button
                    onClick={() =>
                      copyText(
                        Array.isArray(generationResult.hashtags)
                          ? generationResult.hashtags.join(' ')
                          : generationResult.hashtags,
                        'Hashtags'
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-primary/20 text-white transition flex items-center gap-1 text-[11px]"
                  >
                    <FiCopy /> Copy
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(Array.isArray(generationResult.hashtags) ? generationResult.hashtags : []).map(
                    (tag, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-surface border border-white/10 text-xs font-medium text-primary-light"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <button
                onClick={handleGenerate}
                className="px-5 py-3 rounded-xl bg-surface hover:bg-primary/20 border border-primary/30 text-xs font-bold text-white transition flex items-center gap-2"
              >
                <FiRefreshCw /> {isUserAdmin ? 'Regenerate Caption (Unlimited)' : 'Regenerate Caption (1 Credit)'}
              </button>

              <button
                onClick={() => navigate(`/tools/tanglish-caption/editor/${generationResult.id}`)}
                className="px-5 py-3 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple hover:shadow-glow-purple-lg transition flex items-center gap-2"
              >
                <FiEdit3 /> Open Caption Video Editor
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* PRICING MODAL */}
      <CaptionPricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        onPaymentSuccess={() => {
          fetchUsage()
          showToast('Payment successful! Credits updated.')
        }}
      />
    </div>
  )
}
