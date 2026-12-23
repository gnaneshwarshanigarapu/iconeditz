import React, { useEffect, useRef, useState } from 'react'
import { FiPlay } from 'react-icons/fi'
import { resolveVideoUrl, resolveMediaUrl } from '../../utils/media'

export default function CmsVideo({
  videoUrl,
  thumbnailUrl,
  poster,
  image,
  aspectRatio = 'auto', // 'auto', '16:9', '9:16', '1:1'
  fitMode = 'contain',   // 'contain', 'cover'
  autoplay = false,
  muted = true,
  loop = false,
  showControls = true,
  playsInline = true,
  className = '',
  title = '',
  onClick,
}) {
  const videoRef = useRef(null)
  const containerRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)

  const resolvedVideo = resolveVideoUrl(videoUrl)
  const rawPoster = resolveMediaUrl(thumbnailUrl || poster || image, '')
  const isBrandLogoPoster = /og-icon-editz\.png|icon-editz\.jpg/i.test(rawPoster)
  const resolvedPoster = resolvedVideo && isBrandLogoPoster ? '' : rawPoster

  const isAutoplay = Boolean(autoplay)
  const isMuted = isAutoplay ? true : Boolean(muted)

  // Viewport IntersectionObserver for Autoplay visibility detection
  useEffect(() => {
    const videoNode = videoRef.current
    const containerNode = containerRef.current
    if (!videoNode || !containerNode || !isAutoplay) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoNode.play().then(() => {
              setIsPlaying(true)
              setHasStarted(true)
            }).catch(() => {})
          } else {
            videoNode.pause()
            setIsPlaying(false)
          }
        })
      },
      { threshold: 0.25 }
    )

    observer.observe(containerNode)
    return () => observer.disconnect()
  }, [isAutoplay, resolvedVideo])

  const handleManualPlay = (e) => {
    if (onClick) {
      onClick(e)
      return
    }
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        setIsPlaying(false)
      } else {
        videoRef.current.play().then(() => {
          setIsPlaying(true)
          setHasStarted(true)
        }).catch(() => {})
      }
    }
  }

  const [detectedRatio, setDetectedRatio] = useState(null)

  const handleLoadedMetadata = (e) => {
    const v = e.currentTarget
    if (v.videoWidth && v.videoHeight) {
      setDetectedRatio(`${v.videoWidth} / ${v.videoHeight}`)
    }
  }

  // Calculate Aspect Ratio container classes
  const aspectClass =
    aspectRatio === '16:9'
      ? 'aspect-video'
      : aspectRatio === '9:16'
      ? 'aspect-[9/16]'
      : aspectRatio === '1:1'
      ? 'aspect-square'
      : detectedRatio
      ? ''
      : 'aspect-video'

  const objectFitClass = fitMode === 'cover' ? 'object-cover' : 'object-contain'

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#09090D] rounded-xl flex items-center justify-center ${aspectClass} ${className}`}
      style={aspectRatio === 'auto' && detectedRatio ? { aspectRatio: detectedRatio } : undefined}
    >
      {resolvedVideo ? (
        <>
          <video
            ref={videoRef}
            src={resolvedVideo}
            poster={resolvedPoster || undefined}
            autoPlay={isAutoplay}
            muted={isMuted}
            loop={Boolean(loop)}
            controls={isAutoplay ? Boolean(showControls) : hasStarted ? Boolean(showControls) : false}
            playsInline={playsInline}
            preload="metadata"
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => { setIsPlaying(true); setHasStarted(true) }}
            onPause={() => setIsPlaying(false)}
            className={`h-full w-full ${objectFitClass} transition-opacity duration-300`}
          />

          {/* Centered Play Button Overlay when Autoplay is OFF and video not yet started */}
          {!isAutoplay && !hasStarted && (
            <div
              onClick={handleManualPlay}
              className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 hover:bg-black/20"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#7547F8] hover:bg-[#A879FF] text-white shadow-xl shadow-[#7547F8]/30 transition-transform duration-300 hover:scale-110">
                <FiPlay className="text-2xl ml-1 fill-white text-white" />
              </div>
            </div>
          )}
        </>
      ) : resolvedPoster ? (
        <img
          src={resolvedPoster}
          alt={title || 'Media thumbnail'}
          className={`h-full w-full ${objectFitClass}`}
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs font-semibold text-[#777080]">
          No video or poster selected
        </div>
      )}
    </div>
  )
}
