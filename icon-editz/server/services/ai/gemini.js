// server/services/ai/gemini.js
import { z } from 'zod'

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
 * Generate accurate timestamped captions using Gemini AI with Multimodal Audio Input
 */
export async function generateCaptionWithGemini({
  audioData = '',
  audioMimeType = 'audio/wav',
  platform = 'Instagram Reels',
  style = 'Mass',
  spokenLanguage = 'Telugu',
  captionLanguage = 'Tanglish',
  videoDescription = '',
  videoName = 'video.mp4',
  videoDuration = 28.6,
}) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw Object.assign(new Error('GEMINI_API_KEY is not configured in server environment.'), { status: 500 })
  }

  const langKey = (captionLanguage || 'tanglish').toLowerCase()

  let languageInstruction = ''
  if (langKey === 'english') {
    languageInstruction = `TRANSLATION RULE: Translate all spoken speech into natural, accurate English subtitles.`
  } else if (langKey === 'telugu') {
    languageInstruction = `SCRIPT RULE: Write all subtitles in native Telugu script Unicode (e.g. "మీరు రోజూ ఎడిటింగ్ కోసం టైమ్ వేస్ట్ చేస్తున్నారా?").`
  } else {
    // Tanglish default
    languageInstruction = `TANGLISH RULE: Write Telugu speech using Latin/English characters (e.g. "Meeru daily editing kosam time waste chestunnara?").
Keep technical English terms naturally in English (e.g. AI, Machine Learning, Prompt Engineering, Google, YouTube, editing, courses, software, reel, video).
Do NOT use Telugu Unicode script!`
  }

  const systemInstruction = `You are an expert speech recognition and subtitle generator AI.
Your sole job is to listen to the provided audio recording from the video file and accurately transcribe every spoken sentence into timestamped subtitle segments in the requested target language.

Target Caption Language: ${captionLanguage}
${languageInstruction}

STRICT TIMESTAMPS INSTRUCTIONS:
1. Extract REAL speech timestamps (startTime and endTime in seconds) directly corresponding to when each sentence or phrase is spoken in the audio.
2. Do NOT create fake equal-length segments or split into artificial 2-second blocks. If speech lasts 1.7 seconds, use startTime: 0.0, endTime: 1.7. If 4.3 seconds, use startTime: 1.7, endTime: 6.0.
3. Keep segments natural, readable, and perfectly synchronized with spoken audio.

SEPARATE TWO DIFFERENT OUTPUTS:
Output A: Social Media Post Caption (for Instagram description / post body with hook, CTA, and hashtags).
Output B: Timed SRT Subtitles (array of timestamped segments for video subtitle overlays). Do NOT use the social post caption as the subtitle track!`

  const prompt = `INPUT CONTEXT:
Platform: ${platform}
Style: ${style}
Spoken Language in Audio: ${spokenLanguage}
Target Subtitle Language: ${captionLanguage}
Video Filename: ${videoName}
Total Duration: ${videoDuration} seconds
User Context: ${videoDescription || 'Social media video'}

Generate both Output A (Social Post Caption) and Output B (Timed Video Subtitles in ${captionLanguage}).

Return ONLY valid JSON matching this exact structure:
{
  "language": "${langKey}",
  "duration": ${videoDuration},
  "segments": [
    { "id": 1, "startTime": 0.0, "endTime": 2.0, "text": "First spoken line in ${captionLanguage}..." },
    { "id": 2, "startTime": 2.0, "endTime": 4.2, "text": "Second spoken line..." }
  ],
  "social_caption": {
    "main_caption": "Full social post description...",
    "short_caption": "Short post summary...",
    "hook": "Catchy first hook...",
    "cta": "Call to action...",
    "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]
  }
}`

  const parts = []

  // Add Audio inlineData if provided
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
      temperature: 0.2, // Low temperature for factual, high-precision transcription
      responseMimeType: 'application/json',
    },
  }

  const modelsToTry = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro']
  let response = null
  let lastErrorText = ''

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 25000)

  try {
    for (const modelName of modelsToTry) {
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

        lastErrorText = await res.text().catch(() => '')
        console.warn(`[Gemini AI] Model ${modelName} returned status ${res.status}:`, lastErrorText)
      } catch (err) {
        console.warn(`[Gemini AI] Model ${modelName} fetch error:`, err.message)
      }
    }
  } finally {
    clearTimeout(timeoutId)
  }

  if (!response || !response.ok) {
    throw Object.assign(
      new Error(`Caption generation failed. Could not process audio with Gemini AI. ${lastErrorText ? `Details: ${lastErrorText}` : ''}`),
      { status: 502 }
    )
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  const parsed = parseAiJson(rawText)
  if (!parsed) {
    throw Object.assign(new Error('Caption generation failed. AI response returned malformed structure.'), { status: 502 })
  }

  const rawSegments = parsed.segments || parsed.timed_subtitles || []
  if (!Array.isArray(rawSegments) || rawSegments.length === 0) {
    throw Object.assign(new Error('Caption generation failed. No timestamped speech segments detected in audio.'), { status: 502 })
  }

  const formattedSegments = rawSegments.map((s, i) => ({
    id: s.id || i + 1,
    index: s.index || i + 1,
    startTime: typeof s.startTime === 'number' ? s.startTime : parseFloat(s.startTime) || 0,
    endTime: typeof s.endTime === 'number' ? s.endTime : parseFloat(s.endTime) || 0,
    text: (s.text || '').trim(),
  }))

  const social = parsed.social_caption || {}
  const mainCaption = social.main_caption || parsed.main_caption || formattedSegments.map((s) => s.text).join(' ')
  const hook = social.hook || parsed.hook || formattedSegments[0]?.text || ''
  const shortCaption = social.short_caption || parsed.short_caption || hook
  const cta = social.cta || parsed.cta || 'Save & Share this reel!'
  const rawHashtags = social.hashtags || parsed.hashtags || ['#Subtitles', '#IconEditz', '#Reels', '#Video']

  const hashtags = rawHashtags.slice(0, 6).map((h) => (h.startsWith('#') ? h : `#${h}`))

  return {
    language: langKey,
    duration: parsed.duration || videoDuration,
    main_caption: mainCaption,
    short_caption: shortCaption,
    hook,
    cta,
    hashtags,
    segments: formattedSegments,
    timed_subtitles: formattedSegments,
  }
}
