import React, { useEffect } from 'react'
import { FiPlay, FiPause, FiChevronLeft, FiChevronRight, FiVolume2, FiVolumeX } from 'react-icons/fi'
import { formatSecondsToTime } from '../../../utils/captionTiming'

export default function CaptionVideoPreview({
  videoUrl,
  videoRef,
  activeSegment = null,
  styleConfig = {},
  currentTime = 0,
  duration = 0,
  isPlaying = false,
  isMuted = false,
  onToggleMute,
  onTimeUpdate,
  onLoadedMetadata,
  onEnded,
  onTogglePlay,
  onSeek,
  onPrevSegment,
  onNextSegment,
}) {
  // Load Google Fonts for Caption Styles if not already present
  useEffect(() => {
    const fontId = 'google-fonts-caption-editor'
    if (!document.getElementById(fontId)) {
      const link = document.createElement('link')
      link.id = fontId
      link.rel = 'stylesheet'
      link.href =
        'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Anton&family=Bebas+Neue&family=Inter:wght@400;600;700;800;900&family=Montserrat:wght@400;600;700;800&family=Oswald:wght@500;700&family=Playfair+Display:ital,wght@0,600;0,800;1,600&family=Poppins:wght@500;700;800&family=Roboto:wght@500;700;900&display=swap'
      document.head.appendChild(link)
    }
  }, [])

  // Position class helper relative to video container
  const getPositionClass = (pos) => {
    switch (pos) {
      case 'top-left':
        return 'top-8 left-6 text-left justify-start items-start'
      case 'top-center':
        return 'top-8 left-1/2 -translate-x-1/2 text-center justify-center items-start'
      case 'top-right':
        return 'top-8 right-6 text-right justify-end items-start'
      case 'center-left':
        return 'top-1/2 left-6 -translate-y-1/2 text-left justify-start items-center'
      case 'center-center':
        return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center justify-center items-center'
      case 'center-right':
        return 'top-1/2 right-6 -translate-y-1/2 text-right justify-end items-center'
      case 'bottom-left':
        return 'bottom-10 left-6 text-left justify-start items-end'
      case 'bottom-right':
        return 'bottom-10 right-6 text-right justify-end items-end'
      case 'bottom-center':
      default:
        return 'bottom-10 left-1/2 -translate-x-1/2 text-center justify-center items-end'
    }
  }

  // Animation CSS class helper
  const getAnimationClass = (anim) => {
    switch (anim) {
      case 'pop':
      case 'word_pop':
        return 'animate-[popIn_0.3s_ease-out_forwards]'
      case 'fade':
        return 'animate-[fadeIn_0.3s_ease-out_forwards]'
      case 'slide_up':
      case 'fade_up':
        return 'animate-[slideUp_0.35s_ease-out_forwards]'
      case 'slide_down':
        return 'animate-[slideDown_0.35s_ease-out_forwards]'
      case 'zoom':
        return 'animate-[zoomIn_0.3s_ease-out_forwards]'
      case 'punch':
        return 'animate-[punchIn_0.25s_cubic-bezier(0.175,0.885,0.32,1.275)_forwards]'
      case 'bounce':
        return 'animate-bounce'
      case 'typewriter':
        return 'animate-[typewriter_0.4s_steps(20)_forwards]'
      case 'karaoke':
      case 'highlight':
        return 'animate-[pulseHighlight_0.4s_ease-out_forwards]'
      default:
        return ''
    }
  }

  const captionText = activeSegment?.text || ''
  const words = captionText ? captionText.split(/\s+/) : []

  return (
    <div className="space-y-4">
      {/* Keyframe Styles for Animations */}
      <style>{`
        @keyframes popIn {
          0% { transform: scale(0.7); opacity: 0; }
          70% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes slideUp {
          0% { transform: translateY(22px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideDown {
          0% { transform: translateY(-22px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes zoomIn {
          0% { transform: scale(0.4); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes punchIn {
          0% { transform: scale(1.3); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulseHighlight {
          0% { transform: scale(0.95); }
          50% { transform: scale(1.06); }
          100% { transform: scale(1); }
        }
      `}</style>

      {/* 9:16 VIDEO PREVIEW STAGE */}
      <div className="relative w-full aspect-[9/16] max-h-[580px] rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl flex items-center justify-center mx-auto">
        {videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-contain cursor-pointer"
            muted={isMuted}
            onTimeUpdate={onTimeUpdate}
            onLoadedMetadata={onLoadedMetadata}
            onEnded={onEnded}
            onClick={onTogglePlay}
            playsInline
          />
        ) : (
          <div className="p-8 text-center text-text-muted text-xs space-y-2">
            <p className="font-bold text-white text-sm">No Video Selected</p>
            <p>Upload a video to preview synchronized Tanglish captions.</p>
          </div>
        )}

        {/* LIVE SYNCHRONIZED CAPTION OVERLAY */}
        {activeSegment && captionText && (
          <div
            key={activeSegment.id}
            className={`absolute z-20 px-4 max-w-[92%] pointer-events-none flex ${getPositionClass(
              styleConfig.position
            )}`}
          >
            <div
              style={{
                fontFamily: styleConfig.fontFamily ? `'${styleConfig.fontFamily}', sans-serif` : 'Inter, sans-serif',
                fontSize: `${styleConfig.fontSize || 22}px`,
                fontWeight: styleConfig.fontWeight === 'bold' ? 800 : styleConfig.fontWeight === 'extrabold' ? 900 : styleConfig.fontWeight === 'semibold' ? 600 : 400,
                fontStyle: styleConfig.fontStyle || 'normal',
                textTransform: styleConfig.uppercase ? 'uppercase' : 'none',
                letterSpacing: `${styleConfig.letterSpacing || 0}px`,
                lineHeight: styleConfig.lineHeight || 1.3,
                color: styleConfig.color || '#FFFFFF',
                WebkitTextStroke: styleConfig.strokeEnabled
                  ? `${styleConfig.strokeWidth || 3}px ${styleConfig.strokeColor || '#000000'}`
                  : 'none',
                textShadow: styleConfig.shadowEnabled
                  ? `0 ${styleConfig.shadowDistance || 3}px ${styleConfig.shadowBlur || 10}px ${
                      styleConfig.shadowColor || 'rgba(0,0,0,0.9)'
                    }`
                  : 'none',
                backgroundColor: styleConfig.blockEnabled
                  ? styleConfig.blockColor || '#FACA15'
                  : styleConfig.backgroundEnabled
                  ? styleConfig.backgroundColor || '#000000'
                  : 'transparent',
                opacity: styleConfig.backgroundEnabled ? styleConfig.backgroundOpacity ?? 0.85 : 1,
                padding: styleConfig.blockEnabled || styleConfig.backgroundEnabled ? '8px 16px' : '0',
                borderRadius: styleConfig.blockEnabled || styleConfig.backgroundEnabled ? '12px' : '0',
              }}
              className={`leading-tight shadow-2xl ${getAnimationClass(styleConfig.animation)}`}
            >
              {(() => {
                const segStart = parseTimeToSeconds(activeSegment?.startTime)
                const segEnd = parseTimeToSeconds(activeSegment?.endTime)
                const segDuration = Math.max(0.1, segEnd - segStart)
                const progress = Math.max(0, Math.min(1, (currentTime - segStart) / segDuration))
                const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length))

                return words.map((word, idx) => {
                  const isActiveWord = idx === activeWordIdx
                  const isHighlightWord =
                    styleConfig.highlightEnabled && (isActiveWord || idx === 1 || idx === Math.floor(words.length / 2))

                  return (
                    <span
                      key={idx}
                      style={{
                        color: isHighlightWord
                          ? styleConfig.highlightColor || '#FACA15'
                          : styleConfig.color || '#FFFFFF',
                        transform: isActiveWord ? 'scale(1.08)' : 'scale(1)',
                        transition: 'transform 0.1s ease, color 0.1s ease',
                      }}
                      className={`inline-block ${
                        isHighlightWord ? 'font-black mx-1 drop-shadow-md' : 'mx-0.5'
                      }`}
                    >
                      {word}{' '}
                    </span>
                  )
                })
              })()}
            </div>
          </div>
        )}
      </div>

      {/* VIDEO CONTROLS & TIMELINE SCRUBBER */}
      <div className="p-4 rounded-2xl border border-white/10 bg-[#120c24]/90 backdrop-blur-xl space-y-3">
        {/* Scrubber */}
        <div className="flex items-center gap-3 text-xs font-mono text-text-muted">
          <span>{formatSecondsToTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 1}
            step={0.05}
            value={currentTime}
            onChange={(e) => onSeek && onSeek(parseFloat(e.target.value))}
            className="flex-1 accent-primary cursor-pointer h-1.5 bg-white/10 rounded-full"
          />
          <span>{formatSecondsToTime(duration)}</span>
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
              {isPlaying ? (
                <>
                  <FiPause /> Pause
                </>
              ) : (
                <>
                  <FiPlay /> Play
                </>
              )}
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
            onClick={onToggleMute}
            className="p-2 rounded-xl border border-white/10 bg-white/5 text-text-muted hover:text-white transition"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <FiVolumeX size={16} /> : <FiVolume2 size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}
