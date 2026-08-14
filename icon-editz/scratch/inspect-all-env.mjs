import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

console.log('=== ENVIRONMENT KEYS CHECK ===')
const keys = Object.keys(process.env).sort()
for (const k of keys) {
  if (k.includes('API') || k.includes('KEY') || k.includes('GEMINI') || k.includes('OPENAI') || k.includes('AI') || k.includes('GOOGLE')) {
    const val = process.env[k]
    console.log(`- ${k}: present=${Boolean(val)}, length=${val?.length || 0}, prefix=${val ? val.slice(0, 4) + '...' : 'none'}`)
  }
}
