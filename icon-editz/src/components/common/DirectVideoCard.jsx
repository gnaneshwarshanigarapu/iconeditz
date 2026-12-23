import React, { useEffect, useRef, useState } from 'react'
import { FiMaximize2, FiPause, FiPlay } from 'react-icons/fi'

/**
 * Renders an embedded, lazy-loaded video preview inside portfolio cards.
 * Supports muted autoplay in viewport, hover play on desktop, tap-to-toggle on mobile,
 * and automatic 16:9 vs vertical (9:16) aspect-ratio handling without distortion.
 */
export default function DirectVideoCard({
  src,
  title,
  category = '',
  aspectRatio = 'auto',
  onExpand,
}) {
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isVertical, setIsVertical] = useState(() => {
    const cat = String(category).toLowerCase()
    return aspectRatio === '9:16' || cat.includes('reel') || cat.includes('short') || cat.includes('status')
  })

  // Lazy-load video source only when near viewport, and pause when out of view
  useEffect(() => {
    const node = containerRef.current
    if (!node || !src) return

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true)
          loadObserver.disconnect()
        }
      },
      { rootMargin: '250px' }
    )
    loadObserver.observe(node)

    const playObserver = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current
        if (!video) return
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().then(() => setIsPlaying(true)).catch(() => {})
          } else {
            video.pause()
            setIsPlaying(false)
          }
        })
      },
      { threshold: 0.35 }
    )
    playObserver.observe(node)

    return () => {
      loadObserver.disconnect()
      playObserver.disconnect()
    }
  }, [src])

  const handleLoadedMetadata = (e) => {
    const v = e.currentTarget
    if (v.videoWidth && v.videoHeight) {
      setIsVertical(v.videoHeight > v.videoWidth)
    }
  }

  const handleMouseEnter = () => {
    const video = videoRef.current
    if (!video) return
    if (!shouldLoad) setShouldLoad(true)
    video.play().then(() => setIsPlaying(true)).catch(() => {})
  }

  const handleTogglePlay = (e) => {
    e.stopPropagation()
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {})
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  if (!src) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-t-2xl bg-[#101015] p-6 text-center text-xs font-medium text-[#7C7888]">
        Video unavailable
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      className={`relative w-full overflow-hidden bg-[#09090D] flex items-center justify-center ${
        isVertical ? 'aspect-[9/16] max-h-[420px] mx-auto' : 'aspect-video'
      }`}
    >
      {!isLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#101015]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#7547F8] border-t-transparent" />
        </div>
      )}

      <video
        ref={videoRef}
        src={shouldLoad ? src : undefined}
        muted
        loop
        playsInline
        preload={shouldLoad ? 'metadata' : 'none'}
        aria-label={title || 'Project video preview'}
        onLoadedMetadata={handleLoadedMetadata}
        onLoadedData={() => setIsLoaded(true)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className={`h-full w-full ${isVertical ? 'object-contain' : 'object-cover'} transition-transform duration-500 group-hover:scale-[1.03]`}
      />

      {/* Subtle corner controls: tap play/pause + expand full player */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-[#09090D]/80 via-[#09090D]/20 to-transparent p-3 opacity-90 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
          className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-[#292630] bg-[#15141B]/90 text-[#FFFFFF] hover:border-[#7547F8] hover:bg-[#7547F8] transition-colors"
        >
          {isPlaying ? <FiPause className="h-3.5 w-3.5" /> : <FiPlay className="h-3.5 w-3.5 ml-0.5" />}
        </button>

        {onExpand && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onExpand()
            }}
            aria-label="Open full video player"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#7547F8]/40 bg-[#7547F8]/90 px-3 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:bg-[#A879FF] transition-colors"
          >
            <FiMaximize2 className="h-3 w-3" />
            <span>Watch</span>
          </button>
        )}
      </div>
    </div>
  )
}
