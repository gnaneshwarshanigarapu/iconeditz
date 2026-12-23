import React, { useState, useEffect, useMemo } from 'react'
import { FiX, FiCopy, FiCheck, FiVideo, FiExternalLink } from 'react-icons/fi'

export default function VideoPreviewModal({
  isOpen,
  onClose,
  src,
  poster,
  title,
  category,
  subtitle,
  description,
  client,
  tags = [],
  storageProvider,
  fileSize,
  formattedSize,
  url,
  projectLink,
}) {
  const [aspectRatio, setAspectRatio] = useState('16 / 9')
  const [ratioNumber, setRatioNumber] = useState(1.777)
  const [isLoaded, setIsLoaded] = useState(false)
  const [copied, setCopied] = useState(false)

  // Body scroll lock & Escape key listener
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          onClose()
        }
      }

      window.addEventListener('keydown', handleKeyDown)
      return () => {
        document.body.style.overflow = originalOverflow
        window.removeEventListener('keydown', handleKeyDown)
      }
    }
  }, [isOpen, onClose])

  if (!isOpen || !src) return null

  const handleLoadedMetadata = (e) => {
    const video = e.currentTarget
    const w = video.videoWidth
    const h = video.videoHeight
    if (w && h) {
      setAspectRatio(`${w} / ${h}`)
      setRatioNumber(w / h)
    }
    setIsLoaded(true)
  }

  const copyLink = () => {
    const linkToCopy = url || src
    navigator.clipboard.writeText(linkToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Responsive container width based on real video ratio
  // 9:16 portrait (<0.85) -> max-w-[360px] sm:max-w-[400px]
  // 1:1 square (0.85 - 1.15) -> max-w-[480px]
  // 16:9 landscape (>1.15) -> max-w-3xl sm:max-w-4xl
  const wrapperWidthClass = useMemo(() => {
    if (ratioNumber < 0.85) {
      return 'w-full max-w-[360px] sm:max-w-[400px] md:max-w-[420px] mx-auto'
    }
    if (ratioNumber <= 1.15) {
      return 'w-full max-w-[460px] sm:max-w-[500px] mx-auto'
    }
    return 'w-full max-w-3xl md:max-w-4xl mx-auto'
  }, [ratioNumber])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`relative w-full rounded-2xl border border-[#292630] bg-[#15141B] p-5 shadow-2xl space-y-4 my-auto transition-all duration-300 ${wrapperWidthClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#292630] pb-3.5">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7547F8]/20 text-[#A879FF] border border-[#7547F8]/35">
              <FiVideo className="text-lg" />
            </div>
            <div className="min-w-0">
              {category && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A879FF] block">
                  {category} {client ? `• ${client}` : ''}
                </span>
              )}
              <h3 className="text-base font-bold text-[#FFFFFF] truncate max-w-full">
                {title || 'Video Preview'}
              </h3>
              {subtitle && (
                <p className="text-xs text-[#AAA6B5] truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#292630] bg-[#201D29] text-[#AAA6B5] hover:bg-[#7547F8] hover:text-[#FFFFFF] transition-all"
            title="Close Preview (Esc)"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Video Player Container */}
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-black/90 border border-white/10 p-1 min-h-[220px]">
          {!isLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090D]/80 backdrop-blur-sm z-10">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#7547F8] border-t-transparent mb-2" />
              <span className="text-xs text-[#AAA6B5] font-mono">Loading video...</span>
            </div>
          )}

          <div
            className="relative w-full flex items-center justify-center overflow-hidden"
            style={{
              aspectRatio: aspectRatio,
              maxHeight: '72vh',
            }}
          >
            <video
              src={src}
              poster={poster}
              controls
              autoPlay
              preload="auto"
              playsInline
              onLoadedMetadata={handleLoadedMetadata}
              className="h-full w-full object-contain rounded-lg shadow-2xl"
            />
          </div>
        </div>

        {/* Description & Tags */}
        {(description || (tags && tags.length > 0)) && (
          <div className="space-y-2.5 pt-1">
            {description && (
              <p className="text-xs text-[#AAA6B5] leading-relaxed bg-[#101015] p-3 rounded-xl border border-[#292630]">
                {description}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {tags && tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg bg-[#201D29] border border-[#7547F8]/30 px-2.5 py-1 text-[10px] font-semibold text-[#C4ADFF] tracking-wide"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {projectLink && (
                <a
                  href={projectLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A879FF] hover:text-[#FFFFFF] hover:underline ml-auto"
                >
                  <span>Open Link</span> <FiExternalLink className="text-xs" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Footer Link / Info (for media assets) */}
        {(url || formattedSize || storageProvider) && (
          <div className="flex flex-col gap-2 rounded-xl bg-white/[0.03] p-3 text-xs font-mono text-text-muted border border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-medium text-white/70">
                {storageProvider || 'Storage'}{' '}
                {formattedSize || fileSize ? `• ${formattedSize || fileSize}` : ''}
              </span>
              <button
                onClick={copyLink}
                className="flex items-center gap-1 text-[#8B4DFF] hover:underline font-bold font-sans text-xs"
              >
                {copied ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
              </button>
            </div>
            <span className="truncate text-emerald-400 bg-black/50 p-2 rounded border border-white/5 text-[11px]">
              {url || src}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
