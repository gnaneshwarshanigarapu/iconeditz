// server/services/ai/gemini.js
import { z } from 'zod'

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

const segmentSchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  index: z.number().optional(),
  startTime: z.union([z.number(), z.string()]),
  endTime: z.union([z.number(), z.string()]),
  text: z.string(),
})

const socialCaptionSchema = z.object({
  main_caption: z.string().default(''),
  short_caption: z.string().default(''),
  hook: z.string().default(''),
  cta: z.string().default(''),
  hashtags: z.array(z.string()).default([]),
})

const captionOutputSchema = z.object({
  language: z.string().optional(),
  duration: z.number().optional(),
  segments: z.array(segmentSchema).optional(),
  timed_subtitles: z.array(segmentSchema).optional(),
  main_caption: z.string().optional(),
  short_caption: z.string().optional(),
  hook: z.string().optional(),
  cta: z.string().optional(),
  hashtags: z.array(z.string()).optional(),
  social_caption: socialCaptionSchema.optional(),
})

/**
 * Validate, clean, and sort timestamped segments
 */
export function validateAndCleanSegments(rawSegments, videoDuration = 60) {
  if (!Array.isArray(rawSegments)) return []

  const valid = []
  for (const s of rawSegments) {
    let start = typeof s.startTime === 'number' ? s.startTime : parseFloat(s.startTime)
    let end = typeof s.endTime === 'number' ? s.endTime : parseFloat(s.endTime)
    let text = (s.text || '').trim()

    if (isNaN(start) || start < 0) start = 0
    if (isNaN(end) || end <= start) end = start + 1.5
    if (!text) continue

    start = Math.round(start * 1000) / 1000
    end = Math.round(end * 1000) / 1000

    valid.push({
      id: valid.length + 1,
      startTime: start,
      endTime: end,
      text,
    })
  }

  // Sort by startTime ascending
  valid.sort((a, b) => a.startTime - b.startTime)
  return valid
}

/**
 * Convert validated segments into standard SubRip (.srt) string format
 */
export function generateSrtFromSegments(segments = []) {
  if (!Array.isArray(segments) || segments.length === 0) return ''

  const formatSrtTime = (seconds) => {
    const s = Math.max(0, Number(seconds) || 0)
    const hrs = Math.floor(s / 3600)
    const mins = Math.floor((s % 3600) / 60)
    const secs = Math.floor(s % 60)
    const ms = Math.floor((s % 1) * 1000)
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`
  }

  return segments
    .map((seg, idx) => `${idx + 1}\n${formatSrtTime(seg.startTime)} --> ${formatSrtTime(seg.endTime)}\n${seg.text}`)
    .join('\n\n')
}

/**
 * Clean AI output text and parse JSON
 */
function parseAiJson(rawText) {
  if (!rawText || typeof rawText !== 'string') return null
  let cleaned = rawText.trim()
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')

  try {
    const json = JSON.parse(cleaned)
    return captionOutputSchema.parse(json)
  } catch (err) {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      try {
        const json = JSON.parse(match[0])
        return captionOutputSchema.parse(json)
      } catch {
        return null
      }
    }
    return null
  }
}

/**
 * Generate accurate timestamped captions using Gemini AI with Multimodal Video/Audio Input
 */
export async function generateCaptionWithGemini({
  audioData = '',
  audioMimeType = 'audio/wav',
  platform = 'Instagram Reels',
  style = 'Mass',
  spokenLanguage = 'Telugu',
  captionLanguage = 'tanglish',
  videoDescription = '',
  videoName = 'video.mp4',
  videoDuration = 28.6,
}) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error('[Gemini API Error] GEMINI_API_KEY is not configured in server environment.')
    throw Object.assign(new Error('Gemini API key is invalid or missing.'), { status: 500 })
  }

  const langKey = (captionLanguage || 'tanglish').toLowerCase()

  const systemInstruction = `You are a professional subtitle transcription engine.
Analyze the attached video/audio and transcribe the actual spoken dialogue.
Do not invent dialogue.
Do not summarize.
Do not use the filename, title, description or previous captions.
Return every meaningful spoken segment with accurate start and end timestamps.
The timestamps must correspond to the actual speech in the uploaded video.
Requested language: ${langKey}

For tanglish:
Write Telugu speech using Latin/English characters. Keep technical English words naturally in English (e.g. AI, YouTube, editing, Google, Machine Learning, Prompt Engineering). Do NOT write in Telugu Unicode.

For English:
Write natural English.

For Telugu:
Write Telugu Unicode script.

Return ONLY valid JSON.`

  const prompt = `INPUT CONTEXT:
Platform: ${platform}
Style: ${style}
Spoken Language: ${spokenLanguage}
Requested Language: ${langKey}
Video Filename: ${videoName}
Total Duration: ${videoDuration} seconds
Description: ${videoDescription || 'Short video'}

Return ONLY valid JSON with this exact schema:
{
  "language": "${langKey}",
  "duration": ${videoDuration},
  "segments": [
    { "startTime": 0.0, "endTime": 2.15, "text": "Transcribed line in ${langKey}..." },
    { "startTime": 2.15, "endTime": 4.62, "text": "Second line..." }
  ],
  "social_caption": {
    "main_caption": "Full social post text...",
    "short_caption": "Short summary...",
    "hook": "Catchy first hook...",
    "cta": "Call to action...",
    "hashtags": ["#tag1", "#tag2", "#tag3"]
  }
}`

  const parts = []
  if (audioData) {
    parts.push({
      inlineData: {
        mimeType: audioMimeType || 'audio/wav',
        data: audioData,
      },
    })
  }

  parts.push({ text: `${systemInstruction}\n\n${prompt}` })

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  }

  // Unified model configuration with supported fallbacks
  const modelsToTry = [GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite']
  // De-duplicate model list
  const uniqueModels = [...new Set(modelsToTry)]

  let response = null
  let lastErrorStatus = 500
  let lastErrorText = ''

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  try {
    for (const modelName of uniqueModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        })

        if (res.ok) {
          response = res
          break
        }

        lastErrorStatus = res.status
        lastErrorText = await res.text().catch(() => '')
        console.error(`[Gemini API Error] Model ${modelName} returned HTTP ${res.status}: ${lastErrorText}`)
      } catch (err) {
        if (err.name === 'AbortError') {
          console.error(`[Gemini API Error] Timeout Abort for model ${modelName}`)
          throw Object.assign(new Error('Caption generation timed out. Please retry.'), { status: 504 })
        }
        console.error(`[Gemini API Error] Model ${modelName} request failed: ${err.message}`)
      }
    }
  } finally {
    clearTimeout(timeoutId)
  }

  if (!response || !response.ok) {
    if (lastErrorStatus === 404) {
      throw Object.assign(new Error('Gemini model configuration is invalid.'), { status: 500 })
    }
    if (lastErrorStatus === 401 || lastErrorStatus === 403) {
      throw Object.assign(new Error('Gemini API key is invalid or missing.'), { status: 500 })
    }
    throw Object.assign(
      new Error(`Caption generation failed. Server error (${lastErrorStatus}). ${lastErrorText ? `Details: ${lastErrorText}` : ''}`),
      { status: 502 }
    )
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  const parsed = parseAiJson(rawText)
  if (!parsed) {
    throw Object.assign(new Error('Caption generation failed. AI returned invalid JSON structure.'), { status: 502 })
  }

  const rawSegments = parsed.segments || parsed.timed_subtitles || []
  const validatedSegments = validateAndCleanSegments(rawSegments, videoDuration)

  if (validatedSegments.length === 0) {
    throw Object.assign(new Error('Caption generation failed. No valid timestamped speech segments detected.'), { status: 502 })
  }

  const srtString = generateSrtFromSegments(validatedSegments)

  const social = parsed.social_caption || {}
  const mainCaption = social.main_caption || parsed.main_caption || validatedSegments.map((s) => s.text).join(' ')
  const hook = social.hook || parsed.hook || validatedSegments[0]?.text || ''
  const shortCaption = social.short_caption || parsed.short_caption || hook
  const cta = social.cta || parsed.cta || 'Save & Share this reel!'
  const rawHashtags = social.hashtags || parsed.hashtags || ['#Subtitles', '#IconEditz', '#Reels', '#Video']
  const hashtags = rawHashtags.slice(0, 6).map((h) => (h.startsWith('#') ? h : `#${h}`))

  return {
    language: langKey,
    duration: parsed.duration || videoDuration,
    segments: validatedSegments,
    srt: srtString,
    main_caption: mainCaption,
    short_caption: shortCaption,
    hook,
    cta,
    hashtags,
  }
}
