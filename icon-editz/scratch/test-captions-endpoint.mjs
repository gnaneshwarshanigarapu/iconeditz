import dotenv from 'dotenv'
import { generateCaptionWithGemini } from '../server/services/ai/gemini.js'

dotenv.config({ path: '.env' })

async function testBothModes() {
  console.log('=== TEST 1: ENGLISH CAPTION LANGUAGE ===')
  const englishResult = await generateCaptionWithGemini({
    platform: 'Instagram Reels',
    style: 'Mass',
    spokenLanguage: 'Telugu',
    captionLanguage: 'English',
    videoDescription: 'Mass transition editing tutorial for CapCut',
    videoName: 'test-reel.mp4',
    videoDuration: 28.6,
  })
  console.log(JSON.stringify(englishResult, null, 2))

  console.log('\n=== TEST 2: TANGLISH CAPTION LANGUAGE ===')
  const tanglishResult = await generateCaptionWithGemini({
    platform: 'Instagram Reels',
    style: 'Mass',
    spokenLanguage: 'Telugu',
    captionLanguage: 'Tanglish',
    videoDescription: 'Mass transition editing tutorial for CapCut',
    videoName: 'test-reel.mp4',
    videoDuration: 28.6,
  })
  console.log(JSON.stringify(tanglishResult, null, 2))
}

testBothModes().catch(console.error)
