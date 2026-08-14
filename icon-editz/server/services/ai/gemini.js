// server/services/ai/gemini.js
import { z } from 'zod'

const segmentSchema = z.object({
  index: z.number().optional(),
  startTime: z.union([z.number(), z.string()]).optional(),
  endTime: z.union([z.number(), z.string()]).optional(),
  text: z.string().default(''),
})

const captionOutputSchema = z.object({
  main_caption: z.string().default(''),
  short_caption: z.string().default(''),
  hook: z.string().default(''),
  cta: z.string().default(''),
  hashtags: z.array(z.string()).default([]),
  segments: z.array(segmentSchema).optional(),
  timed_subtitles: z.array(segmentSchema).optional(),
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
 * Smart contextual caption generator (supports both English and Tanglish modes).
 * Generates both OUTPUT A (Social Caption) and OUTPUT B (Timed SRT Subtitles).
 */
export function generateFallbackTanglishCaption({
  platform = 'Instagram Reels',
  style = 'Mass',
  spokenLanguage = 'Telugu',
  captionLanguage = 'Tanglish',
  videoDescription = '',
  transcript = '',
  videoName = 'video.mp4',
  videoDuration = 28.6,
}) {
  const duration = Math.max(5, Number(videoDuration) || 28.6)
  const cleanName = (videoName || 'video').replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
  const context = transcript || videoDescription || cleanName

  const isEditingVideo = /edit|before|after|color|lut|capcut|transition|reel|vlog|cinematic|visual|preview/i.test(context)
  const isEnglishMode = (captionLanguage || '').toLowerCase() === 'english'
  
  let hook = ''
  let mainCaption = ''
  let shortCaption = ''
  let cta = ''
  let hashtags = []
  let lines = []

  if (isEnglishMode) {
    if (isEditingVideo) {
      hook = '💥 Check out this before vs after video transformation!'
      mainCaption = `Elevate your reels with this high-level video editing and color grading style! 🎬\n\nContent details: ${context}.\n\nSeamless transitions and sharp visuals combined to create viral content.\n\nSave this video right now for your next editing project!`
      shortCaption = `💥 Next-Level Video Editing Transformation | ${cleanName}`
      cta = '🔥 Save this reel & share it with your creator friends!'
      hashtags = ['#VideoEditing', '#BeforeAfter', '#ReelEditing', '#IconEditz', '#ViralEdits']
    } else {
      hook = `✨ Have you seen this video content? Highly recommended!`
      mainCaption = `Unseen highlights and impressive moments in this video! 🚀\n\nContent summary: ${context}.\n\nCheck out these visuals and share your favorite part in the comments below!`
      shortCaption = `✨ ${cleanName} — Full Video Highlights!`
      cta = '👇 Comment below and tag your friends who need to see this!'
      hashtags = ['#EnglishSubtitles', '#ReelHighlights', '#IconEditz', '#ViralContent', '#VideoReels']
    }

    lines = [
      hook,
      `Video editing and visual style details: ${context}.`,
      `Seamless transitions and rich color depth for maximum engagement.`,
      `Save this reel and tag @icon._editz in your creation!`,
    ]
  } else {
    if (isEditingVideo) {
      hook = '💥 Ee Before vs After Visual Transformation chusara? Mass Overloaded!'
      mainCaption = `Ee level video editing & color grading style mee reels ki next-level look isthundi! 🎬\n\nContent details: ${context}.\n\nSeamless transitions and sharp visuals combined together to create viral social media content.\n\nTry this visual look right now and save this reel for your next project!`
      shortCaption = `💥 Ee Visual Transformation Edit Next-Level! | ${cleanName}`
      cta = '🔥 Save this reel & share with your creator friends!'
      hashtags = ['#VideoEditing', '#BeforeAfter', '#ReelsTelugu', '#IconEditz', '#ViralEdits']
    } else {
      hook = `✨ Ee Video Content Chusara? Highly Recommended!`
      mainCaption = `Ee video lo unseen highlights & impressive moments unnai! 🚀\n\nContent summary: ${context}.\n\nCheck out these visuals and let us know your favorite part in the comments below!`
      shortCaption = `✨ ${cleanName} — Full Video Highlights!`
      cta = '👇 Comment below and tag your friends who need to see this!'
      hashtags = ['#TanglishCaptions', '#TeluguReels', '#IconEditz', '#ViralContent', '#ReelsIndia']
    }

    lines = [
      hook,
      `Ee video editing & visual style details: ${context}.`,
      `Seamless transitions and rich color depth for maximum engagement.`,
      `Save this reel and tag @icon._editz in your creation!`,
    ]
  }

  const partDuration = Number((duration / lines.length).toFixed(2))
  const timedSubtitles = lines.map((text, idx) => {
    const start = Number((idx * partDuration).toFixed(2))
    let end = Number(((idx + 1) * partDuration).toFixed(2))
    if (idx === lines.length - 1) end = Number(duration.toFixed(2))
    return {
      index: idx + 1,
      startTime: start,
      endTime: end,
      text,
    }
  })

  return {
    main_caption: mainCaption,
    short_caption: shortCaption,
    hook,
    cta,
    hashtags,
    segments: timedSubtitles,
    timed_subtitles: timedSubtitles,
  }
}

/**
 * Generate Tanglish/English caption using Gemini API
 */
export async function generateCaptionWithGemini({
  platform = 'Instagram Reels',
  style = 'Mass',
  spokenLanguage = 'Telugu',
  captionLanguage = 'Tanglish',
  videoDescription = '',
  transcript = '',
  videoName = 'video.mp4',
  videoDuration = 28.6,
}) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.warn('[Gemini AI] GEMINI_API_KEY not found in environment. Using contextual generator.')
    return generateFallbackTanglishCaption({ platform, style, spokenLanguage, captionLanguage, videoDescription, transcript, videoName, videoDuration })
  }

  const isEnglishMode = (captionLanguage || '').toLowerCase() === 'english'

  const systemInstruction = isEnglishMode
    ? `You are generating English subtitles and social media post descriptions from the actual uploaded video's speech.
Listen to the actual audio and translate any Telugu speech into natural, clear English.
Do not invent dialogue or fake content.
Return timestamped segments with start time, end time, and text.`
    : `You are generating Tanglish (Telugu + English) subtitles and social media post descriptions from the actual uploaded video's speech.
Tanglish means Telugu written using Latin/English characters, mixed naturally with English.
Do not use Telugu Unicode script. Preserve technical English terms.
Do not invent dialogue or fake content.
Return timestamped segments with start time, end time, and text.`

  const prompt = `INPUT:
Platform: ${platform}
Style: ${style}
Spoken language: ${spokenLanguage}
Target subtitle language: ${captionLanguage}
Video filename: ${videoName}
Video duration: ${videoDuration} seconds
Video information: ${videoDescription || 'Short social media video'}
Audio transcript / speech: ${transcript || 'Audio speech in video'}

Generate both Output A (Social Post Caption) and Output B (Timed SRT Subtitles in ${captionLanguage}).

Return ONLY valid JSON matching this schema:
{
  "main_caption": "string",
  "short_caption": "string",
  "hook": "string",
  "cta": "string",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "timed_subtitles": [
    { "index": 1, "startTime": 0.0, "endTime": 3.5, "text": "Subtitle line 1..." },
    { "index": 2, "startTime": 3.5, "endTime": 7.0, "text": "Subtitle line 2..." }
  ]
}`

  const modelsToTry = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro']
  let response = null
  let lastErrorText = ''

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: systemInstruction + '\n\n' + prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json',
    },
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 15000)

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
        console.warn(`[Gemini API Warning] Model ${modelName} status ${res.status}:`, lastErrorText)
      } catch (err) {
        console.warn(`[Gemini API Warning] Model ${modelName} fetch failed:`, err.message)
      }
    }
  } finally {
    clearTimeout(timeoutId)
  }

  if (!response || !response.ok) {
    console.warn('[Gemini API Unavailable] Falling back to contextual generator.')
    return generateFallbackTanglishCaption({ platform, style, spokenLanguage, captionLanguage, videoDescription, transcript, videoName, videoDuration })
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  const parsed = parseAiJson(rawText)
  if (!parsed) {
    console.warn('[Gemini Malformed Output] Falling back to contextual generator.')
    return generateFallbackTanglishCaption({ platform, style, spokenLanguage, captionLanguage, videoDescription, transcript, videoName, videoDuration })
  }

  const formattedHashtags = (parsed.hashtags || [])
    .slice(0, 5)
    .map((h) => (h.startsWith('#') ? h : `#${h}`))

  const rawSubtitles = parsed.timed_subtitles || parsed.segments || []
  const timedSubtitles = rawSubtitles.map((s, i) => ({
    index: s.index || i + 1,
    startTime: typeof s.startTime === 'number' ? s.startTime : parseFloat(s.startTime) || 0,
    endTime: typeof s.endTime === 'number' ? s.endTime : parseFloat(s.endTime) || 0,
    text: s.text || '',
  }))

  return {
    main_caption: parsed.main_caption,
    short_caption: parsed.short_caption,
    hook: parsed.hook,
    cta: parsed.cta,
    hashtags: formattedHashtags.length > 0 ? formattedHashtags : ['#Subtitles', '#IconEditz', '#ViralContent', '#Reels', '#Video'],
    segments: timedSubtitles,
    timed_subtitles: timedSubtitles,
  }
}
