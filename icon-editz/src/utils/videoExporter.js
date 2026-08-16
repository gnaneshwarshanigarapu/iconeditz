// src/utils/videoExporter.js
import { parseTimeToSeconds } from './captionTiming'

/**
 * Renders video frames with burned-in caption overlay to Canvas and encodes to MP4/WebM Blob
 */
export async function exportVideoWithCaptions({
  videoFile,
  videoUrl,
  segments = [],
  styleConfig = {},
  targetWidth = 1080,
  targetHeight = 1920,
  onProgress = () => {},
}) {
  return new Promise(async (resolve, reject) => {
    try {
      // Create offscreen video element
      const video = document.createElement('video')
      video.src = videoUrl || (videoFile ? URL.createObjectURL(videoFile) : '')
      video.crossOrigin = 'anonymous'
      video.muted = false
      video.playsInline = true

      await new Promise((res, rej) => {
        video.onloadedmetadata = () => res()
        video.onerror = (e) => rej(new Error('Failed to load video for export.'))
      })

      const width = targetWidth || video.videoWidth || 1080
      const height = targetHeight || video.videoHeight || 1920
      const duration = video.duration || 10

      // Create canvas for rendering
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')

      // Prepare audio track capture
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const source = audioCtx.createMediaElementSource(video)
      const destination = audioCtx.createMediaStreamDestination()
      source.connect(destination)
      source.connect(audioCtx.destination) // Allow playback if unmuted

      // Combine Canvas Video Stream + Video Audio Stream
      const canvasStream = canvas.captureStream(30)
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...destination.stream.getAudioTracks(),
      ])

      // Determine supported MIME type
      let mimeType = 'video/webm;codecs=vp9,opus'
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8,opus'
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm'
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/mp4'
      }

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 8000000, // 8 Mbps high quality
      })

      const chunks = []
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType })
        audioCtx.close().catch(() => {})
        resolve(blob)
      }

      mediaRecorder.onerror = (err) => {
        audioCtx.close().catch(() => {})
        reject(err)
      }

      // Start recording
      mediaRecorder.start(100)
      video.currentTime = 0
      await video.play()

      // Render Loop
      let animationFrameId
      const renderFrame = () => {
        if (video.paused || video.ended || video.currentTime >= duration) {
          cancelAnimationFrame(animationFrameId)
          if (mediaRecorder.state === 'recording') {
            mediaRecorder.stop()
          }
          onProgress(100)
          return
        }

        const currentTime = video.currentTime
        onProgress(Math.min(99, Math.round((currentTime / duration) * 100)))

        // 1. Draw Video Frame (Maintain original aspect ratio, fit/cover canvas)
        ctx.fillStyle = '#000000'
        ctx.fillRect(0, 0, width, height)

        const videoAspect = (video.videoWidth || 1) / (video.videoHeight || 1)
        const canvasAspect = width / height

        let drawW = width
        let drawH = height
        let drawX = 0
        let drawY = 0

        if (videoAspect > canvasAspect) {
          drawH = width / videoAspect
          drawY = (height - drawH) / 2
        } else {
          drawW = height * videoAspect
          drawX = (width - drawW) / 2
        }

        ctx.drawImage(video, drawX, drawY, drawW, drawH)

        // 2. Find Active Caption for currentTime
        const activeSeg = segments.find((s) => {
          const start = parseTimeToSeconds(s.startTime)
          const end = parseTimeToSeconds(s.endTime)
          return currentTime >= start && currentTime < end
        })

        if (activeSeg && activeSeg.text) {
          renderCaptionOverlay(ctx, activeSeg, styleConfig, currentTime, width, height)
        }

        animationFrameId = requestAnimationFrame(renderFrame)
      }

      renderFrame()
    } catch (err) {
      console.error('[Export Video Failure]', err)
      reject(err)
    }
  })
}

/**
 * Draws styled caption text overlay on Canvas with support for stroke, shadow, background boxes & karaoke highlights
 */
function renderCaptionOverlay(ctx, segment, styleConfig, currentTime, canvasWidth, canvasHeight) {
  const text = segment.text || ''
  const words = text.split(/\s+/)
  if (words.length === 0) return

  // Calculate scaled font size relative to 1080p canvas width
  const scale = canvasWidth / 400
  const baseFontSize = (styleConfig.fontSize || 22) * scale
  const fontFamily = styleConfig.fontFamily ? `'${styleConfig.fontFamily}', sans-serif` : 'Inter, sans-serif'
  const fontWeight = styleConfig.fontWeight === 'bold' ? '800' : styleConfig.fontWeight === 'extrabold' ? '900' : '700'
  const fontStyle = styleConfig.fontStyle || 'normal'

  ctx.save()
  ctx.font = `${fontStyle} ${fontWeight} ${baseFontSize}px ${fontFamily}`
  ctx.textBaseline = 'middle'

  // Calculate active word index for Karaoke / Word Pop
  const segStart = parseTimeToSeconds(segment.startTime)
  const segEnd = parseTimeToSeconds(segment.endTime)
  const segDuration = Math.max(0.1, segEnd - segStart)
  const progress = Math.max(0, Math.min(1, (currentTime - segStart) / segDuration))
  const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length))

  // Measure word widths
  const spaceWidth = ctx.measureText(' ').width
  const wordWidths = words.map((w) => ctx.measureText(styleConfig.uppercase ? w.toUpperCase() : w).width)
  const totalTextWidth = wordWidths.reduce((a, b) => a + b, 0) + spaceWidth * (words.length - 1)

  // Calculate position coordinates
  const position = styleConfig.position || 'bottom-center'
  let startX = canvasWidth / 2 - totalTextWidth / 2
  let startY = canvasHeight * 0.85

  if (position.includes('top')) startY = canvasHeight * 0.15
  if (position.includes('center') && !position.includes('bottom') && !position.includes('top')) startY = canvasHeight * 0.5
  if (position.includes('left')) startX = canvasWidth * 0.08
  if (position.includes('right')) startX = canvasWidth * 0.92 - totalTextWidth

  // Draw Background Box if enabled
  if (styleConfig.blockEnabled || styleConfig.backgroundEnabled) {
    const paddingX = 24 * scale
    const paddingY = 14 * scale
    const boxX = startX - paddingX
    const boxY = startY - baseFontSize / 2 - paddingY / 2
    const boxW = totalTextWidth + paddingX * 2
    const boxH = baseFontSize + paddingY

    ctx.fillStyle = styleConfig.blockEnabled
      ? styleConfig.blockColor || '#FACA15'
      : styleConfig.backgroundColor || '#000000'
    ctx.globalAlpha = styleConfig.backgroundEnabled ? styleConfig.backgroundOpacity ?? 0.85 : 1
    ctx.beginPath()
    if (ctx.roundRect) {
      ctx.roundRect(boxX, boxY, boxW, boxH, 12 * scale)
    } else {
      ctx.rect(boxX, boxY, boxW, boxH)
    }
    ctx.fill()
    ctx.globalAlpha = 1
  }

  // Draw Shadow if enabled
  if (styleConfig.shadowEnabled) {
    ctx.shadowColor = styleConfig.shadowColor || 'rgba(0,0,0,0.9)'
    ctx.shadowBlur = (styleConfig.shadowBlur || 10) * scale
    ctx.shadowOffsetY = (styleConfig.shadowDistance || 3) * scale
  }

  // Draw Words
  let currX = startX
  words.forEach((word, idx) => {
    const formattedWord = styleConfig.uppercase ? word.toUpperCase() : word
    const isHighlight =
      styleConfig.highlightEnabled && (idx === activeWordIdx || idx === 1 || idx === Math.floor(words.length / 2))

    const wordColor = isHighlight
      ? styleConfig.highlightColor || '#FACA15'
      : styleConfig.color || '#FFFFFF'

    // Stroke
    if (styleConfig.strokeEnabled) {
      ctx.strokeStyle = styleConfig.strokeColor || '#000000'
      ctx.lineWidth = (styleConfig.strokeWidth || 3) * scale
      ctx.strokeText(formattedWord, currX, startY)
    }

    // Fill Text
    ctx.fillStyle = wordColor
    ctx.fillText(formattedWord, currX, startY)

    currX += wordWidths[idx] + spaceWidth
  })

  ctx.restore()
}
