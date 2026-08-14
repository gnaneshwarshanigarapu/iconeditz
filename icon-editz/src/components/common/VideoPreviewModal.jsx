import React, { useState, useMemo } from 'react'
import { FiX, FiCopy, FiCheck, FiVideo, FiExternalLink, FiFolder } from 'react-icons/fi'

export default function VideoPreviewModal({
  isOpen,
  onClose,
  src,
  poster,
  title,
  subtitle,
  description,
  tags = [],
  storageProvider,
  fileSize,
  formattedSize,
  url,
}) {
  const [aspectRatio, setAspectRatio] = useState('16 / 9')
  const [ratioNumber, setRatioNumber] = useState(1.777)
  const [isLoaded, setIsLoaded] = useState(false)
  const [copied, setCopied] = useState(false)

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

  // Determine modal width based on video aspect ratio
  // 9:16 portrait (<0.85) -> max-w-[360px] sm:max-w-[400px]
  // 1:1 square (0.85 - 1.15) -> max-w-[460px]
  // 16:9 landscape (>1.15) -> max-w-3xl sm:max-w-4xl
  const wrapperWidthClass = useMemo(() => {
    if (ratioNumber < 0.85) {
      return 'w-full max-w-[340px] sm:max-w-[380px] md:max-w-[400px] mx-auto'
    }
    if (ratioNumber <= 1.15) {
      return 'w-full max-w-[440px] sm:max-w-[480px] mx-auto'
    }
    return 'w-full max-w-3xl md:max-w-4xl mx-auto'
  }, [ratioNumber])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
      <div
        className={`relative w-full rounded-2xl border border-white/10 bg-[#120c24] p-5 shadow-2xl space-y-4 my-auto transition-all duration-300 ${wrapperWidthClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <FiVideo className="text-lg" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white truncate max-w-full">
                {title || 'Video Preview'}
              </h3>
              {subtitle && (
                <p className="text-xs text-text-muted truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-text-muted hover:bg-white/10 hover:text-white transition-all"
            title="Close Preview"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Video Area Container */}
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-black/80 border border-white/10 p-1 min-h-[220px]">
          {!isLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mb-2" />
              <span className="text-xs text-text-muted font-mono">Loading video metadata...</span>
            </div>
          )}

          <div
            className="relative w-full flex items-center justify-center overflow-hidden"
            style={{
              aspectRatio: aspectRatio,
              maxHeight: ratioNumber < 0.85 ? '68vh' : '72vh',
            }}
          >
            <video
              src={src}
              poster={poster}
              controls
              preload="auto"
              playsInline
              onLoadedMetadata={handleLoadedMetadata}
              className="h-full w-full object-contain rounded-lg shadow-2xl"
            />
          </div>
        </div>

        {/* Description & Tags */}
        {(description || (tags && tags.length > 0)) && (
          <div className="space-y-2 pt-1">
            {description && (
              <p className="text-xs text-white/80 leading-relaxed bg-white/[0.02] p-3 rounded-xl border border-white/5">
                {description}
              </p>
            )}
            {tags && tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-primary/20 border border-primary/30 px-2.5 py-1 text-[10px] font-semibold text-purple-200 tracking-wide"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions / URL Bar */}
        <div className="flex flex-col gap-2 rounded-xl bg-white/[0.03] p-3 text-xs font-mono text-text-muted border border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-sans font-medium text-white/70">
              {storageProvider || 'Storage Provider'}{' '}
              {formattedSize || fileSize ? `• ${formattedSize || fileSize}` : ''}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={url || src}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-cyan-400 hover:underline font-sans text-xs"
              >
                <FiExternalLink /> Open
              </a>
              <button
                onClick={copyLink}
                className="flex items-center gap-1 text-primary hover:underline font-bold font-sans text-xs"
              >
                {copied ? <FiCheck className="text-emerald-400" /> : <FiCopy />}
                <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
          <span className="truncate text-emerald-400 bg-black/50 p-2 rounded border border-white/5 text-[11px]">
            {url || src}
          </span>
        </div>
      </div>
    </div>
  )
}
