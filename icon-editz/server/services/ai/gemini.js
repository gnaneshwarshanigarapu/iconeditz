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
  // Strip markdown code block ticks if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
  
  try {
    const json = JSON.parse(cleaned)
    return captionOutputSchema.parse(json)
  } catch (err) {
    // Attempt fallback JSON extraction using regex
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
 * Generate Tanglish caption using Gemini API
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
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured on the server'),
      { status: 503, step: 'ai_configuration' }
    )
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
12. Do not invent products, prices, offers, discounts, features or claims.
13. Avoid generic AI language.
14. Make it sound like a real Telugu Instagram creator.
15. Keep the caption engaging and easy to copy.
16. Avoid unnecessary long paragraphs.
17. Use Romanized Telugu + English.
18. Do not use Telugu Unicode unless explicitly requested.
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
        parts: [
          { text: systemInstruction + '\n\n' + prompt }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json'
    }
  }

  for (const modelName of modelsToTry) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        response = res
        break
      }

      lastErrorText = await res.text().catch(() => '')
      console.warn(`[Gemini API Warning] Model ${modelName} returned status ${res.status}:`, lastErrorText)

      if (res.status === 429) {
        throw Object.assign(new Error('AI generation service rate limit reached. Please try again shortly.'), { status: 429, step: 'rate_limit' })
      }
    } catch (err) {
      if (err.status === 429) throw err
      console.warn(`[Gemini API Warning] Model ${modelName} fetch failed:`, err.message)
    }
  }

  if (!response || !response.ok) {
    console.error('[Gemini API Fatal Error]', lastErrorText)
    throw Object.assign(
      new Error('AI caption generation service is temporarily unavailable. Please try again shortly.'),
      { status: 502, step: 'ai_generation' }
    )
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

  const parsed = parseAiJson(rawText)
  if (!parsed) {
    console.error('[Gemini Malformed Output]', rawText)
    throw Object.assign(
      new Error('AI generated malformed output format'),
      { status: 502, step: 'ai_output_validation' }
    )
  }

  // Ensure hashtags formatting
  const formattedHashtags = (parsed.hashtags || [])
    .slice(0, 5)
    .map(h => (h.startsWith('#') ? h : `#${h}`))

  return {
    main_caption: parsed.main_caption,
    short_caption: parsed.short_caption,
    hook: parsed.hook,
    cta: parsed.cta,
    hashtags: formattedHashtags.length > 0 ? formattedHashtags : ['#Tanglish', '#ReelsTelugu', '#IconEditz', '#TeluguCreators', '#Viral']
  }
}
