import React, { useRef, useState, useEffect } from 'react'
import { FiPlay, FiPause, FiChevronLeft, FiChevronRight, FiVolume2, FiVolumeX } from 'react-icons/fi'

export default function CaptionVideoPreview({
  videoUrl,
  captionText = 'Ee video chusaka normal content anni boring anipisthayi 🔥',
  styleConfig = {},
  currentTime = 0,
  duration = 0,
  isPlaying = false,
  onTogglePlay,
  onSeek,
  onPrevSegment,
  onNextSegment,
}) {
  const videoRef = useRef(null)
  const [isMuted, setIsMuted] = useState(false)

  // Align position classes
  const getPositionClass = (pos) => {
    switch (pos) {
      case 'top-left':
        return 'top-8 left-8 text-left justify-start items-start'
      case 'top-center':
        return 'top-8 left-1/2 -translate-x-1/2 text-center justify-center items-start'
      case 'top-right':
        return 'top-8 right-8 text-right justify-end items-start'
      case 'center-left':
        return 'top-1/2 left-8 -translate-y-1/2 text-left justify-start items-center'
      case 'center-center':
        return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center justify-center items-center'
      case 'center-right':
        return 'top-1/2 right-8 -translate-y-1/2 text-right justify-end items-center'
      case 'bottom-left':
        return 'bottom-12 left-8 text-left justify-start items-end'
      case 'bottom-right':
        return 'bottom-12 right-8 text-right justify-end items-end'
      case 'bottom-center':
      default:
        return 'bottom-12 left-1/2 -translate-x-1/2 text-center justify-center items-end'
    }
  }

  // Animation CSS class helper
  const getAnimationClass = (anim) => {
    switch (anim) {
      case 'pop':
        return 'animate-bounce'
      case 'fade':
        return 'transition-opacity duration-300'
      case 'bounce':
        return 'animate-bounce'
      case 'typewriter':
        return 'tracking-wider'
      case 'highlight':
        return 'scale-105 transition-transform'
      default:
        return ''
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 100)
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`
  }

  // Parse words to highlight 2nd/3rd word if highlightEnabled
  const words = captionText ? captionText.split(' ') : ['Icon', 'Caption', 'Editor']

  return (
    <div className="space-y-4">
      {/* VIDEO PREVIEW CONTAINER */}
      <div className="relative w-full aspect-[9/16] max-h-[580px] rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl flex items-center justify-center mx-auto">
        {videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-contain"
            loop
            muted={isMuted}
            onClick={onTogglePlay}
          />
        ) : (
          <div className="p-8 text-center text-text-muted text-xs space-y-2">
            <p className="font-bold text-white">No Video Uploaded</p>
            <p>Upload a video to preview live styled captions in real-time.</p>
          </div>
        )}

        {/* LIVE CAPTION TEXT OVERLAY */}
        {captionText && (
          <div className={`absolute z-20 px-6 max-w-[90%] pointer-events-none flex ${getPositionClass(styleConfig.position)}`}>
            <div
              style={{
                fontFamily: styleConfig.fontFamily || 'Inter',
                fontSize: `${styleConfig.fontSize || 22}px`,
                fontWeight: styleConfig.fontWeight || 'bold',
                textTransform: styleConfig.uppercase ? 'uppercase' : 'none',
                letterSpacing: `${styleConfig.letterSpacing || 0}px`,
                lineHeight: styleConfig.lineHeight || 1.3,
                color: styleConfig.color || '#FFFFFF',
                WebkitTextStroke: styleConfig.strokeEnabled ? `${styleConfig.strokeWidth || 3}px ${styleConfig.strokeColor || '#000000'}` : 'none',
                textShadow: styleConfig.shadowEnabled ? `0 ${styleConfig.shadowDistance || 3}px ${styleConfig.shadowBlur || 10}px ${styleConfig.shadowColor || 'rgba(0,0,0,0.8)'}` : 'none',
                backgroundColor: styleConfig.blockEnabled
                  ? styleConfig.blockColor || '#FACA15'
                  : styleConfig.backgroundEnabled
                  ? styleConfig.backgroundColor || '#000000'
                  : 'transparent',
                opacity: styleConfig.backgroundEnabled ? styleConfig.backgroundOpacity ?? 0.85 : 1,
                padding: styleConfig.blockEnabled || styleConfig.backgroundEnabled ? '8px 16px' : '0',
                borderRadius: styleConfig.blockEnabled || styleConfig.backgroundEnabled ? '12px' : '0',
              }}
              className={`leading-tight font-sans shadow-2xl transition-all duration-150 ${getAnimationClass(styleConfig.animation)}`}
            >
              {words.map((word, idx) => {
                const isHighlightWord = styleConfig.highlightEnabled && (idx === 1 || idx === Math.floor(words.length / 2))
                return (
                  <span
                    key={idx}
                    style={{
                      color: isHighlightWord ? styleConfig.highlightColor || '#FACA15' : styleConfig.color || '#FFFFFF',
                    }}
                    className={isHighlightWord ? 'font-black scale-105 inline-block mx-1' : 'mx-0.5'}
                  >
                    {word}{' '}
                  </span>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* VIDEO CONTROLS & TIMELINE SCRUBBER */}
      <div className="p-4 rounded-2xl border border-white/10 bg-[#120c24]/90 backdrop-blur-xl space-y-3">
        {/* Scrubber */}
        <div className="flex items-center gap-3 text-xs font-mono text-text-muted">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 60}
            step={0.1}
            value={currentTime}
            onChange={(e) => onSeek && onSeek(parseFloat(e.target.value))}
            className="flex-1 accent-primary cursor-pointer h-1.5 bg-white/10 rounded-full"
          />
          <span>{formatTime(duration || 60)}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevSegment}
              className="p-2 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition"
              title="Previous Caption Segment"
            >
              <FiChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className="px-4 py-2 rounded-xl bg-gradient-purple text-white text-xs font-bold shadow-glow-purple hover:scale-[1.02] transition flex items-center gap-1.5"
            >
              {isPlaying ? <><FiPause /> Pause</> : <><FiPlay /> Play</>}
            </button>

            <button
              type="button"
              onClick={onNextSegment}
              className="p-2 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition"
              title="Next Caption Segment"
            >
              <FiChevronRight size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-xl border border-white/10 bg-white/5 text-text-muted hover:text-white transition"
          >
            {isMuted ? <FiVolumeX size={16} /> : <FiVolume2 size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}
