// src/pages/tools/CaptionEditor.jsx
import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  FiPlay, FiPause, FiVolume2, FiVolumeX, FiMaximize, FiArrowLeft, FiPlus, 
  FiTrash2, FiScissors, FiZoomIn, FiZoomOut, FiDownload, FiCheck, FiSliders, 
  FiType, FiGrid, FiActivity, FiMic
} from 'react-icons/fi'

const TEMPLATES = [
  { id: 'minimal', name: 'Minimal', font: 'Inter', color: '#FFFFFF', bg: 'rgba(0,0,0,0.6)', shadow: 'none' },
  { id: 'bold', name: 'Bold Yellow', font: 'Impact', color: '#FACC15', bg: '#000000', shadow: '0 4px 10px rgba(0,0,0,0.8)' },
  { id: 'neon', name: 'Neon Purple', font: 'Arial', color: '#9D5CFF', bg: 'rgba(15,7,30,0.85)', shadow: '0 0 20px #9D5CFF' },
  { id: 'karaoke', name: 'Karaoke Active', font: 'Helvetica', color: '#22C55E', bg: 'rgba(0,0,0,0.7)', shadow: 'none' },
  { id: 'creator', name: 'Mass Creator', font: 'Trebuchet MS', color: '#FFFFFF', bg: '#DC2626', shadow: '0 4px 6px rgba(0,0,0,0.5)' },
]

const TRANSITIONS = ['None', 'Fade', 'Pop', 'Zoom', 'Scale', 'Slide Left', 'Slide Up']

export default function CaptionEditor() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Video & Playback state
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(30)
  const [isMuted, setIsMuted] = useState(false)
  const [aspectRatio, setAspectRatio] = useState('9:16') // '9:16', '1:1', '16:9'

  // Captions state
  const [captions, setCaptions] = useState([
    { id: '1', start: 0, end: 3, text: 'Eeroju manam oka important decision gurinchi maatladukundam' },
    { id: '2', start: 3.2, end: 6.5, text: 'Ee video chusaka normal content anni boring anipisthayi' },
    { id: '3', start: 6.8, end: 10, text: 'Ikada secret tip entante consistently create cheyadam' },
    { id: '4', start: 10.2, end: 14, text: 'Follow IconEditz for more daily Tanglish reel tips' },
  ])
  const [selectedCaptionId, setSelectedCaptionId] = useState('1')
  const [editorMode, setEditorMode] = useState('WORD') // 'WORD' or 'LINE'

  // Style Settings
  const [activeTab, setActiveTab] = useState('Text') // 'Text', 'Templates', 'Transitions', 'AI Audio'
  const [fontFamily, setFontFamily] = useState('Inter')
  const [fontSize, setFontSize] = useState(24)
  const [textColor, setTextColor] = useState('#FACC15')
  const [bgColor, setBgColor] = useState('rgba(0,0,0,0.7)')
  const [selectedTransition, setSelectedTransition] = useState('Pop')
  const [toastMessage, setToastMessage] = useState('')

  const videoRef = useRef(null)

  useEffect(() => {
    // Attempt fetching caption record if ID provided
    if (id && id !== 'demo') {
      import('../../utils/supabase').then(async (m) => {
        const token = (await m.getSession())?.data?.session?.access_token
        if (token) {
          fetch(`/api/captions?action=history&page=1&limit=50`, {
            headers: { Authorization: `Bearer ${token}` }
          })
            .then(res => res.json())
            .then(data => {
              const found = (data.data || []).find(item => item.id === id)
              if (found && found.main_caption) {
                // Split main caption into lines
                const lines = found.main_caption.split('\n').filter(Boolean)
                if (lines.length > 0) {
                  const step = 30 / lines.length
                  setCaptions(lines.map((l, idx) => ({
                    id: String(idx + 1),
                    start: Number((idx * step).toFixed(1)),
                    end: Number(((idx + 1) * step).toFixed(1)),
                    text: l.trim()
                  })))
                }
              }
            })
            .catch(() => {})
        }
      })
    }
  }, [id])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Playback handlers
  const togglePlay = () => {
    if (isPlaying) {
      videoRef.current?.pause()
    } else {
      videoRef.current?.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  const handleSeek = (e) => {
    const seekTime = parseFloat(e.target.value)
    setCurrentTime(seekTime)
    if (videoRef.current) {
      videoRef.current.currentTime = seekTime
    }
  }

  // Current active caption
  const activeCaption = captions.find(
    (c) => currentTime >= c.start && currentTime <= c.end
  ) || captions.find(c => c.id === selectedCaptionId)

  // Export SRT
  const exportSRT = () => {
    let srtContent = ''
    captions.forEach((c, idx) => {
      const formatTime = (sec) => {
        const date = new Date(sec * 1000)
        const hh = String(date.getUTCHours()).padStart(2, '0')
        const mm = String(date.getUTCMinutes()).padStart(2, '0')
        const ss = String(date.getUTCSeconds()).padStart(2, '0')
        const ms = String(date.getUTCMilliseconds()).padStart(3, '0')
        return `${hh}:${mm}:${ss},${ms}`
      }
      srtContent += `${idx + 1}\n${formatTime(c.start)} --> ${formatTime(c.end)}\n${c.text}\n\n`
    })

    const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tanglish-captions-${id || 'export'}.srt`
    link.click()
    URL.revokeObjectURL(url)
    showToast('SRT Subtitles downloaded!')
  }

  // Apply template
  const applyTemplate = (t) => {
    setFontFamily(t.font)
    setTextColor(t.color)
    setBgColor(t.bg)
    showToast(`Applied ${t.name} Template`)
  }

  return (
    <div className="min-h-screen bg-[#07050d] text-white flex flex-col pt-24 sm:pt-28">
      {/* TOP NAVBAR */}
      <div className="h-14 border-b border-white/10 px-4 flex items-center justify-between bg-surface/90">
        <div className="flex items-center gap-3">
          <Link
            to="/tools/tanglish-caption"
            className="p-2 rounded-xl bg-background border border-white/10 text-text-muted hover:text-white transition"
          >
            <FiArrowLeft size={18} />
          </Link>
          <span className="text-sm font-bold text-white">Icon Caption Editor</span>
          <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-semibold">
            {aspectRatio}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportSRT}
            className="px-4 py-2 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple hover:shadow-glow-purple-lg transition flex items-center gap-1.5"
          >
            <FiDownload /> Export SRT / Captions
          </button>
        </div>
      </div>

      {/* MAIN THREE PANEL WORKFLOW */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        {/* LEFT PANEL: CAPTIONS LIST */}
        <div className="lg:col-span-3 border-r border-white/10 p-4 bg-[#0a0714] flex flex-col space-y-4 overflow-y-auto max-h-[calc(100vh-8.5rem)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">Captions</h3>
            <div className="flex rounded-lg bg-surface border border-white/10 p-0.5 text-[10px]">
              <button
                onClick={() => setEditorMode('WORD')}
                className={`px-2 py-1 rounded font-semibold ${editorMode === 'WORD' ? 'bg-primary text-white' : 'text-text-muted'}`}
              >
                WORD
              </button>
              <button
                onClick={() => setEditorMode('LINE')}
                className={`px-2 py-1 rounded font-semibold ${editorMode === 'LINE' ? 'bg-primary text-white' : 'text-text-muted'}`}
              >
                LINE
              </button>
            </div>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {captions.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedCaptionId(c.id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  selectedCaptionId === c.id
                    ? 'border-primary bg-primary/10 shadow-sm'
                    : 'border-white/10 bg-surface/50 hover:border-primary/40'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-text-muted mb-1">
                  <span>{c.start}s - {c.end}s</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setCaptions(captions.filter(x => x.id !== c.id))
                    }}
                    className="text-red-400 hover:text-red-300"
                  >
                    <FiTrash2 />
                  </button>
                </div>
                <textarea
                  value={c.text}
                  onChange={(e) => {
                    const newText = e.target.value
                    setCaptions(captions.map(x => x.id === c.id ? { ...x, text: newText } : x))
                  }}
                  rows={2}
                  className="w-full bg-transparent text-xs text-white outline-none resize-none font-medium"
                />
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              const lastEnd = captions.length > 0 ? captions[captions.length - 1].end : 0
              setCaptions([
                ...captions,
                { id: crypto.randomUUID(), start: lastEnd + 0.2, end: lastEnd + 3, text: 'New Tanglish caption line...' }
              ])
            }}
            className="w-full py-2.5 rounded-xl border border-dashed border-primary/40 hover:border-primary text-xs font-bold text-primary flex items-center justify-center gap-1.5 transition"
          >
            <FiPlus /> Add Caption Block
          </button>
        </div>

        {/* CENTER PANEL: VIDEO PREVIEW */}
        <div className="lg:col-span-6 bg-black p-6 flex flex-col items-center justify-between border-r border-white/10 overflow-hidden">
          {/* Aspect Ratio Selector */}
          <div className="flex items-center gap-2 mb-4 bg-surface p-1 rounded-xl border border-white/10 text-xs">
            {['9:16', '1:1', '16:9'].map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  aspectRatio === ratio ? 'bg-gradient-purple text-white' : 'text-text-muted hover:text-white'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          {/* Video Container */}
          <div
            className={`relative rounded-2xl border border-white/20 overflow-hidden bg-surface shadow-2xl flex items-center justify-center transition-all ${
              aspectRatio === '9:16'
                ? 'w-72 h-[450px]'
                : aspectRatio === '1:1'
                ? 'w-80 h-80'
                : 'w-full max-w-lg h-64'
            }`}
          >
            {/* Overlay Simulated Video Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-purple-950/40 to-black/90 flex items-center justify-center">
              <span className="text-xs text-text-muted">Video Track Preview ({aspectRatio})</span>
            </div>

            {/* LIVE OVERLAY CAPTION */}
            {activeCaption && (
              <motion.div
                key={activeCaption.id + selectedTransition}
                initial={{ opacity: 0, scale: selectedTransition === 'Zoom' ? 0.8 : 1 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  fontFamily,
                  fontSize: `${fontSize}px`,
                  color: textColor,
                  backgroundColor: bgColor,
                }}
                className="absolute bottom-12 px-4 py-2 rounded-xl text-center font-extrabold max-w-[85%] backdrop-blur-sm shadow-xl z-20"
              >
                {activeCaption.text}
              </motion.div>
            )}
          </div>

          {/* PLAYBACK CONTROLS */}
          <div className="w-full max-w-lg mt-6 space-y-2">
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                className="p-3 rounded-full bg-gradient-purple text-white shadow-glow-purple hover:scale-105 transition"
              >
                {isPlaying ? <FiPause size={18} /> : <FiPlay size={18} />}
              </button>

              <input
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                className="flex-1 accent-primary cursor-pointer"
              />

              <span className="text-xs font-mono text-text-muted">
                {currentTime.toFixed(1)}s / {duration}s
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: STYLING & TEMPLATES */}
        <div className="lg:col-span-3 p-4 bg-[#0a0714] space-y-6 overflow-y-auto max-h-[calc(100vh-8.5rem)]">
          {/* TABS */}
          <div className="flex border-b border-white/10 text-xs font-bold text-text-muted">
            {['Text', 'Templates', 'Transitions'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-3 border-b-2 transition ${
                  activeTab === tab ? 'border-primary text-primary' : 'border-transparent hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TAB 1: TEXT CUSTOMIZATION */}
          {activeTab === 'Text' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-2">Font Family</label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface border border-white/10 text-xs text-white outline-none"
                >
                  <option value="Inter">Inter (Clean Modern)</option>
                  <option value="Impact">Impact (Mass Bold)</option>
                  <option value="Arial">Arial (Standard)</option>
                  <option value="Trebuchet MS">Trebuchet MS (Creator)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-2">
                  Font Size ({fontSize}px)
                </label>
                <input
                  type="range"
                  min={14}
                  max={40}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-2">Text Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-8 h-8 rounded border-none cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-text-muted">{textColor}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-2">Background Overlay</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor.startsWith('#') ? bgColor : '#000000'}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-8 rounded border-none cursor-pointer bg-transparent"
                  />
                  <span className="text-xs font-mono text-text-muted">{bgColor}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TEMPLATES */}
          {activeTab === 'Templates' && (
            <div className="space-y-3">
              <p className="text-xs text-text-muted">Choose a preset style for your Tanglish reel:</p>
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => applyTemplate(t)}
                  className="w-full p-3 rounded-xl border border-white/10 bg-surface/60 hover:border-primary/50 text-left transition flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{t.name}</p>
                    <p className="text-[10px] text-text-muted">{t.font} • {t.color}</p>
                  </div>
                  <span
                    style={{ color: t.color, backgroundColor: t.bg }}
                    className="px-2 py-1 rounded text-[10px] font-bold"
                  >
                    Preview
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* TAB 3: TRANSITIONS */}
          {activeTab === 'Transitions' && (
            <div className="grid grid-cols-2 gap-2">
              {TRANSITIONS.map((tr) => (
                <button
                  key={tr}
                  onClick={() => setSelectedTransition(tr)}
                  className={`p-3 rounded-xl border text-xs font-semibold transition text-center ${
                    selectedTransition === tr
                      ? 'border-primary bg-primary/20 text-white'
                      : 'border-white/10 bg-surface/60 text-text-muted hover:border-primary/40'
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
