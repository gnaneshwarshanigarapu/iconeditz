// scratch/test-gemini-model.mjs
import dotenv from 'dotenv'
dotenv.config({ path: '.env' })
dotenv.config({ path: '.env.cms.local' })
dotenv.config({ path: '.env.local' })
dotenv.config({ path: 'icon-editz/.env' })

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY

console.log('=== GEMINI DIAGNOSTIC START ===')
console.log('Gemini API key:', apiKey ? `FOUND (${apiKey.substring(0, 6)}...${apiKey.substring(apiKey.length - 4)})` : 'NOT FOUND')
const configuredModel = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
console.log('Configured Gemini Model:', configuredModel)

if (!apiKey) {
  console.error('ERROR: No GEMINI_API_KEY found in process.env!')
  process.exit(1)
}

async function testListModels() {
  console.log('\n--- 1. Testing List Models API ---')
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
  try {
    const res = await fetch(endpoint)
    console.log('List Models HTTP Status:', res.status)
    if (res.ok) {
      const data = await res.json()
      const generateModels = (data.models || [])
        .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
        .map((m) => m.name.replace('models/', ''))
      console.log('Available generateContent models:', generateModels)
    } else {
      const errText = await res.text()
      console.error('List Models Error:', res.status, errText)
    }
  } catch (err) {
    console.error('List Models Fetch Failed:', err.message)
  }
}

async function testSimpleGeneration(modelName) {
  console.log(`\n--- 2. Testing Simple GenerateContent with model "${modelName}" ---`)
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`
  const payload = {
    contents: [{ role: 'user', parts: [{ text: 'Return the word OK.' }] }],
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    console.log(`Model "${modelName}" HTTP Status:`, res.status)
    const text = await res.text()

    if (res.ok) {
      try {
        const json = JSON.parse(text)
        const reply = json.candidates?.[0]?.content?.parts?.[0]?.text
        console.log(`Model "${modelName}" Reply:`, reply?.trim())
        return true
      } catch {
        console.log(`Model "${modelName}" raw text:`, text)
        return true
      }
    } else {
      console.error(`Model "${modelName}" Error Output:`, text)
      return false
    }
  } catch (err) {
    console.error(`Model "${modelName}" Fetch Error:`, err.message)
    return false
  }
}

async function run() {
  await testListModels()
  const ok20 = await testSimpleGeneration('gemini-2.0-flash')
  const ok15 = await testSimpleGeneration('gemini-1.5-flash')
  console.log('\n=== GEMINI DIAGNOSTIC COMPLETE ===')
}

run().catch(console.error)
