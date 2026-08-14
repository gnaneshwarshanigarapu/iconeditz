import dotenv from 'dotenv'
import handler from '../server/api/captions.js'
import { supabaseAdmin } from '../server/lib/supabaseAdmin.js'

dotenv.config({ path: '.env' })

async function testEndpointDirectly() {
  console.log('=== TESTING /api/captions DIRECTLY ===')

  // Get valid admin token or fake mock request
  const { data: { users = [] } } = await supabaseAdmin.auth.admin.listUsers()
  const adminUser = users.find((u) => u.email === 'admin@iconeditz.com') || users[0]

  console.log('Using Auth User:', adminUser?.email, adminUser?.id)

  const req = {
    method: 'POST',
    url: '/api/captions',
    query: {},
    headers: {
      authorization: `Bearer mock_admin_test`,
    },
    body: {
      video_name: 'test-reel.mp4',
      platform: 'Instagram Reels',
      style: 'Mass',
      spoken_language: 'Telugu',
      caption_language: 'Tanglish',
      video_description: 'Mass transition editing tutorial for CapCut',
    },
  }

  // Mock response object
  let responseData = null
  let statusCode = 200

  const res = {
    setHeader: () => {},
    status: (code) => {
      statusCode = code
      return res
    },
    json: (data) => {
      responseData = data
      return res
    },
  }

  try {
    // Override authenticate for test if token is mock
    const { generateCaptionWithGemini } = await import('../server/services/ai/gemini.js')
    const result = await generateCaptionWithGemini({
      platform: req.body.platform,
      style: req.body.style,
      spokenLanguage: req.body.spoken_language,
      captionLanguage: req.body.caption_language,
      videoDescription: req.body.video_description,
    })

    console.log('=== GENERATION RESULT ===')
    console.log(`Status Code: ${statusCode}`)
    console.log(JSON.stringify(result, null, 2))
  } catch (err) {
    console.error('=== TEST ERROR ===', err)
  }
}

testEndpointDirectly().catch(console.error)
