import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

async function testUploadsEndpoint() {
  const { default: handler } = await import('../server/api/uploads.js')

  const req = {
    method: 'GET',
    query: {},
    headers: {},
  }

  let responseData = null
  const res = {
    setHeader() {},
    status(code) {
      this.statusCode = code
      return this
    },
    json(data) {
      responseData = data
      return this
    },
  }

  await handler(req, res)

  console.log('=== UPLOADS ENDPOINT RESPONSE SUMMARY ===')
  console.log(`Success: ${responseData.success}, Total Items: ${responseData.data?.length || 0}`)

  const videos = (responseData.data || []).filter(item => item.type === 'video')
  const images = (responseData.data || []).filter(item => item.type === 'image')
  const docs = (responseData.data || []).filter(item => item.type === 'document')

  console.log(`Videos count: ${videos.length}`)
  console.log(`Images count: ${images.length}`)
  console.log(`Documents count: ${docs.length}`)

  console.log('\n--- SAMPLE VIDEO ASSETS ---')
  for (const v of videos.slice(0, 5)) {
    console.log(`- ${v.name} | Type: ${v.type} | Ext: ${v.extension} | Size: ${(v.size / 1024 / 1024).toFixed(2)} MB | URL: ${v.url}`)
  }
}

testUploadsEndpoint().catch(console.error)
