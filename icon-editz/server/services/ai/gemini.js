// server/services/ai/gemini.js
import { z } from 'zod'

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash'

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
 * Classify Gemini HTTP errors into clean user-facing errors while logging details server-side
 */
export function classifyGeminiError(status, errorText = '', model = GEMINI_MODEL) {
  console.error(`[Gemini API Error] Status: ${status} | Model: ${model} | Details: ${errorText.substring(0, 300)}`)

  if (status === 401 || status === 403) {
    return Object.assign(new Error('Gemini API key is invalid or unauthorized.'), { status: 401 })
  }
  if (status === 404) {
    return Object.assign(new Error('Gemini model is unavailable or unsupported.'), { status: 404 })
  }
  if (status === 429) {
    return Object.assign(new Error('Gemini rate limit exceeded. Please retry.'), { status: 429 })
  }
  if (status === 400) {
    return Object.assign(new Error('Invalid request payload to Gemini API.'), { status: 400 })
  }
  if (status >= 500) {
    return Object.assign(new Error(`Gemini service error (${status}). Please try again later.`), { status: 502 })
  }
  return Object.assign(new Error(`Gemini API error (${status}).`), { status: status || 500 })
}

/**
 * Validate, clean, clamp, and sort timestamped segments
 */
export function validateAndCleanSegments(rawSegments, videoDuration = 60) {
  if (!Array.isArray(rawSegments)) return []

  const maxDuration = Math.max(1, Number(videoDuration) || 60) + 1.0 // Allow slight padding
  const valid = []

  for (const s of rawSegments) {
    let start = typeof s.startTime === 'number' ? s.startTime : parseFloat(s.startTime)
    let end = typeof s.endTime === 'number' ? s.endTime : parseFloat(s.endTime)
    let text = (s.text || '').trim()

    if (isNaN(start) || start < 0) start = 0
    if (isNaN(end) || end <= start) end = start + 1.5
    if (end > maxDuration) end = maxDuration
    if (!text) continue

    // Round to 3 decimal places for precision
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

  // Adjust overlaps if any
  for (let i = 0; i < valid.length - 1; i++) {
    if (valid[i].endTime > valid[i + 1].startTime) {
      valid[i].endTime = valid[i + 1].startTime
    }
  }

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
 * Server-side minimal test: Verify Gemini API key & model access before video pipeline
 */
export async function verifyGeminiModel(apiKey, modelName = GEMINI_MODEL) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`
  const testPayload = {
    contents: [{ role: 'user', parts: [{ text: 'Return the word OK.' }] }],
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw classifyGeminiError(res.status, errText, modelName)
    }

    return true
  } catch (err) {
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('Caption generation timed out. Please retry.'), { status: 504 })
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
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
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_KEY

  if (!apiKey) {
    console.error('[Gemini API Diagnostic] Gemini API key: NOT FOUND')
    throw Object.assign(new Error('Gemini API key is invalid or missing.'), { status: 500 })
  }

  console.log('[Gemini API Diagnostic] Gemini API key: FOUND')
  console.log('[Gemini API Diagnostic] Gemini model:', GEMINI_MODEL)

  const langKey = (captionLanguage || 'tanglish').toLowerCase()

  // STEP 1: Execute minimal sanity check first
  await verifyGeminiModel(apiKey, GEMINI_MODEL)

  // STEP 2: Main Multimodal Subtitle Transcription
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

Return ONLY valid JSON matching this exact schema:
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

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 35000)

  let response = null
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw classifyGeminiError(res.status, errText, GEMINI_MODEL)
    }

    response = res
  } catch (err) {
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('Caption generation timed out. Please retry.'), { status: 504 })
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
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
