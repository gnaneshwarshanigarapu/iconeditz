// server/services/ai/gemini.js
import { z } from 'zod'

const captionOutputSchema = z.object({
  main_caption: z.string().default(''),
  short_caption: z.string().default(''),
  hook: z.string().default(''),
  cta: z.string().default(''),
  hashtags: z.array(z.string()).default([]),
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
 * High-quality offline fallback Tanglish caption generator.
 * Used when third-party AI keys are missing, rate-limited, or timing out.
 */
export function generateFallbackTanglishCaption({
  platform = 'Instagram Reels',
  style = 'Mass',
  spokenLanguage = 'Telugu',
  captionLanguage = 'Tanglish',
  videoDescription = '',
  transcript = '',
}) {
  const desc = videoDescription || transcript || 'video reel'
  const styleLower = (style || 'Mass').toLowerCase()

  let hook = '🔥 Inka enduku lateu? Check this out now!'
  let cta = '👉 Save this Reel & share with your friends!'
  let mainCaption = `Meeru daily editing kosam time waste chestunnara? Stop right now! 🎬\n\nThis video shows the ultimate workflow for ${desc}. Entha simple gaa and clean gaa undo chusara?\n\nIcon Editz assets vadi mee edits ni next level ki tisukuvellandi! Share it with your friends who need this!`
  let shortCaption = `🔥 ${desc} — Edit like a pro in seconds!`
  let hashtags = ['#Tanglish', '#ReelsTelugu', '#IconEditz', '#TeluguCreators', '#ViralEdits']

  if (styleLower.includes('mass') || styleLower.includes('attitude')) {
    hook = '💥 Enti bro... Visuals ala unnai? Mass Overloaded!'
    cta = '🔥 Save kotti mee friends tho share cheyandi!'
    mainCaption = `Ee level editing ki fan aipovalsinde! 🚀 Ee style and transition tho mee reels instant viral aipotai.\n\nVideo detail: ${desc}.\n\nTry this mass look right now and tag @icon._editz!`
    shortCaption = `💥 Pure Mass Telugu Reel Vibe! ${desc}`
    hashtags = ['#MassEdits', '#TeluguReels', '#IconEditz', '#MassCapCut', '#ReelViral']
  } else if (styleLower.includes('funny') || styleLower.includes('village')) {
    hook = '😂 Chusi navvakunda undaleru mama!'
    cta = '👇 Comment cheyandi mee friend evaru ila chestharu!'
    mainCaption = `Abba thammudu! Ee scene and video content chusara? ${desc} 😄\n\nFull fun & comedy vibes guaranteed! Video save chesi mee friends squad to share cheyandi!`
    shortCaption = `😂 Pure Fun Telugu Vibes! ${desc}`
    hashtags = ['#TeluguFunny', '#ComedyReels', '#IconEditz', '#TeluguComedy', '#ViralReels']
  } else if (styleLower.includes('emotional') || styleLower.includes('love')) {
    hook = '❤️ Ee lines direct heart touch avuthayi...'
    cta = '💖 Share with that special person in your life!'
    mainCaption = `Konnlu maatalu ila manasuki hattukuntaayi... ✨\n\n${desc}\n\nFeel the music & visuals together. Pure emotion delivered!`
    shortCaption = `❤️ Deep Feeling Telugu Status | ${desc}`
    hashtags = ['#TeluguLove', '#HeartTouching', '#IconEditz', '#Feelings', '#TeluguStatus']
  }

  return {
    main_caption: mainCaption,
    short_caption: shortCaption,
    hook,
    cta,
    hashtags,
  }
}

/**
 * Generate Tanglish caption using Gemini API (with seamless fallback)
 */
export async function generateCaptionWithGemini({
  platform = 'Instagram Reels',
  style = 'Mass',
  spokenLanguage = 'Telugu',
  captionLanguage = 'Tanglish',
  videoDescription = '',
  transcript = '',
}) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.warn('[Gemini AI] GEMINI_API_KEY not found in environment. Using fallback Tanglish generator.')
    return generateFallbackTanglishCaption({ platform, style, spokenLanguage, captionLanguage, videoDescription, transcript })
  }

  const systemInstruction = `You are the official AI caption writer for IconEditz.
You specialize in creating highly engaging Telugu + English Tanglish captions for Indian social media creators.

RULES:
1. Write Telugu using English/Roman letters.
2. Mix English naturally with Telugu.
3. Never make the writing sound like a translation.
4. Never use formal textbook Telugu.
5. Use natural conversational Indian Telugu.
6. The first line must be a strong hook.
7. Keep captions mobile-friendly.
8. Use emojis naturally, not excessively.
9. Match the selected platform.
10. Match the selected style.
11. Do not invent facts about the video.
12. Make it sound like a real Telugu Instagram creator.
13. Keep the caption engaging and easy to copy.
14. Format output ONLY as valid JSON.
`

  const prompt = `INPUT:
Platform: ${platform}
Style: ${style}
Spoken language: ${spokenLanguage}
Caption language: ${captionLanguage}
Video information: ${videoDescription || 'Short social media video reel'}
Transcript / Audio content: ${transcript || 'Audio speech in video'}

Generate:
- main caption
- short caption
- hook
- CTA
- exactly 5 relevant trending hashtags

Return ONLY valid JSON matching this schema:
{
  "main_caption": "string",
  "short_caption": "string",
  "hook": "string",
  "cta": "string",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]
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

  // 15-second AbortController timeout to prevent Vercel 504 / gateway timeouts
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
    console.warn('[Gemini API Unavailable] Falling back to Tanglish template generator.')
    return generateFallbackTanglishCaption({ platform, style, spokenLanguage, captionLanguage, videoDescription, transcript })
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  const parsed = parseAiJson(rawText)
  if (!parsed) {
    console.warn('[Gemini Malformed Output] Falling back to Tanglish template generator.')
    return generateFallbackTanglishCaption({ platform, style, spokenLanguage, captionLanguage, videoDescription, transcript })
  }

  const formattedHashtags = (parsed.hashtags || [])
    .slice(0, 5)
    .map((h) => (h.startsWith('#') ? h : `#${h}`))

  return {
    main_caption: parsed.main_caption,
    short_caption: parsed.short_caption,
    hook: parsed.hook,
    cta: parsed.cta,
    hashtags: formattedHashtags.length > 0 ? formattedHashtags : ['#Tanglish', '#ReelsTelugu', '#IconEditz', '#TeluguCreators', '#Viral'],
  }
}
