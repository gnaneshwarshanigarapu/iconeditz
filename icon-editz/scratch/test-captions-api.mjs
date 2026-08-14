import dotenv from 'dotenv'
import { generateCaptionWithGemini } from '../server/services/ai/gemini.js'

dotenv.config({ path: '.env' })

async function testCaptionsApi() {
  console.log('=== TESTING GEMINI CAPTION GENERATION ===')
  console.log('GEMINI_API_KEY present:', Boolean(process.env.GEMINI_API_KEY))
  console.log('GEMINI_API_KEY length:', process.env.GEMINI_API_KEY?.length || 0)

  try {
    const result = await generateCaptionWithGemini({
      platform: 'Instagram Reels',
      style: 'Mass',
      spokenLanguage: 'Telugu',
      captionLanguage: 'Tanglish',
      videoDescription: 'Mass action reel video editing tutorial',
      transcript: 'Guys follow these simple steps to edit mass reels in CapCut',
    })
    console.log('=== GEMINI GENERATION SUCCESS ===')
    console.log(JSON.stringify(result, null, 2))
  } catch (err) {
    console.error('=== GEMINI GENERATION FAILED ===')
    console.error('Message:', err.message)
    console.error('Status:', err.status)
    console.error('Step:', err.step)
  }
}

testCaptionsApi().catch(console.error)
