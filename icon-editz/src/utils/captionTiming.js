// src/utils/captionTiming.js

/**
 * Parse time string (e.g., "00:03.50", "01:15", "3.5") or number into seconds.
 */
export function parseTimeToSeconds(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val
  if (!val) return 0
  const str = String(val).trim()
  const parts = str.split(':')
  if (parts.length === 2) {
    const mins = parseFloat(parts[0]) || 0
    const secs = parseFloat(parts[1]) || 0
    return mins * 60 + secs
  }
  if (parts.length === 3) {
    const hrs = parseFloat(parts[0]) || 0
    const mins = parseFloat(parts[1]) || 0
    const secs = parseFloat(parts[2]) || 0
    return hrs * 3600 + mins * 60 + secs
  }
  return parseFloat(str) || 0
}

/**
 * Format seconds into "MM:SS.ms" or "MM:SS"
 */
export function formatSecondsToTime(seconds, includeMs = true) {
  const s = Math.max(0, Number(seconds) || 0)
  const mins = Math.floor(s / 60)
  const secs = Math.floor(s % 60)
  if (!includeMs) {
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  const ms = Math.floor((s % 1) * 100)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`
}

/**
 * Format seconds into SubRip SRT timestamp format "HH:MM:SS,mmm"
 */
export function formatSrtTimestamp(seconds) {
  const s = Math.max(0, Number(seconds) || 0)
  const hrs = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = Math.floor(s % 60)
  const ms = Math.floor((s % 1) * 1000)

  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`
}

/**
 * Generate standard SubRip (.srt) string from caption segments
 */
export function generateSrt(segments = []) {
  if (!Array.isArray(segments) || segments.length === 0) return ''

  return segments
    .map((seg, idx) => {
      const index = seg.index || idx + 1
      const startSec = parseTimeToSeconds(seg.startTimeSeconds ?? seg.startTime)
      const endSec = parseTimeToSeconds(seg.endTimeSeconds ?? seg.endTime)
      const startFormatted = formatSrtTimestamp(startSec)
      const endFormatted = formatSrtTimestamp(endSec)
      const text = (seg.text || '').trim()

      return `${index}\n${startFormatted} --> ${endFormatted}\n${text}`
    })
    .join('\n\n')
}

/**
 * Split caption text into timed segments scaled to total video duration.
 */
export function createTimedSegmentsFromText(mainCaption, videoDurationSeconds = 15) {
  const duration = Math.max(3, Number(videoDurationSeconds) || 15)
  if (!mainCaption || typeof mainCaption !== 'string') {
    return [
      {
        id: 'seg_1',
        startTime: '00:00.00',
        endTime: formatSecondsToTime(duration),
        startTimeSeconds: 0,
        endTimeSeconds: duration,
        text: 'Generated Tanglish Caption...',
      },
    ]
  }

  // Split into sentences / phrases
  const sentences = mainCaption
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)

  if (sentences.length === 0) {
    return [
      {
        id: 'seg_1',
        startTime: '00:00.00',
        endTime: formatSecondsToTime(duration),
        startTimeSeconds: 0,
        endTimeSeconds: duration,
        text: mainCaption.trim(),
      },
    ]
  }

  // Calculate weighted duration per sentence based on character length
  const totalChars = sentences.reduce((acc, s) => acc + Math.max(5, s.length), 0)
  let accumulatedTime = 0

  return sentences.map((text, idx) => {
    const charLength = Math.max(5, text.length)
    const share = charLength / totalChars
    let segDuration = Number((duration * share).toFixed(2))
    
    if (segDuration < 1.5 && duration >= sentences.length * 1.5) {
      segDuration = 1.5
    }

    const startSec = Number(accumulatedTime.toFixed(2))
    let endSec = Number((startSec + segDuration).toFixed(2))
    if (idx === sentences.length - 1) {
      endSec = Number(duration.toFixed(2))
    }
    accumulatedTime = endSec

    return {
      id: `seg_${idx + 1}`,
      startTime: formatSecondsToTime(startSec),
      endTime: formatSecondsToTime(endSec),
      startTimeSeconds: startSec,
      endTimeSeconds: endSec,
      text,
    }
  })
}
