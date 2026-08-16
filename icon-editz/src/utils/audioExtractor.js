// src/utils/audioExtractor.js

/**
 * Encodes an AudioBuffer into a 16-bit PCM mono WAV Blob
 */
function audioBufferToWav(buffer) {
  const numChannels = 1
  const sampleRate = buffer.sampleRate
  const format = 1 // 16-bit PCM
  const bitDepth = 16

  const samples = buffer.getChannelData(0)
  const bytesPerSample = bitDepth / 8
  const blockAlign = numChannels * bytesPerSample

  const dataByteCount = samples.length * bytesPerSample
  const headerByteCount = 44
  const totalByteCount = headerByteCount + dataByteCount

  const arrayBuffer = new ArrayBuffer(totalByteCount)
  const view = new DataView(arrayBuffer)

  /* RIFF identifier */
  writeString(view, 0, 'RIFF')
  /* RIFF chunk length */
  view.setUint32(4, 36 + dataByteCount, true)
  /* RIFF format */
  writeString(view, 8, 'WAVE')
  /* Subchunk1 ID */
  writeString(view, 12, 'fmt ')
  /* Subchunk1 size (16 for PCM) */
  view.setUint32(16, 16, true)
  /* Audio format */
  view.setUint16(20, format, true)
  /* Num channels */
  view.setUint16(22, numChannels, true)
  /* Sample rate */
  view.setUint32(24, sampleRate, true)
  /* Byte rate */
  view.setUint32(28, sampleRate * blockAlign, true)
  /* Block align */
  view.setUint16(32, blockAlign, true)
  /* Bits per sample */
  view.setUint16(34, bitDepth, true)
  /* Subchunk2 ID */
  writeString(view, 36, 'data')
  /* Subchunk2 size */
  view.setUint32(40, dataByteCount, true)

  // Write 16-bit PCM audio samples
  let offset = 44
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true)
    offset += 2
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' })
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i))
  }
}

/**
 * Converts a Blob to Base64 string
 */
export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result || ''
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

/**
 * Extract audio from a video File object as a 16kHz mono WAV base64 string
 */
export async function extractAudioFromVideo(videoFile) {
  try {
    const arrayBuffer = await videoFile.arrayBuffer()
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      throw new Error('Web Audio API is not supported in this browser.')
    }

    const audioCtx = new AudioContextClass()
    const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer)

    // Render to 16,000 Hz mono for optimal speech recognition
    const targetSampleRate = 16000
    const targetDuration = decodedBuffer.duration
    const targetLength = Math.ceil(targetDuration * targetSampleRate)

    const OfflineCtxClass = window.OfflineAudioContext || window.webkitOfflineAudioContext
    const offlineCtx = new OfflineCtxClass(1, targetLength, targetSampleRate)

    const source = offlineCtx.createBufferSource()
    source.buffer = decodedBuffer
    source.connect(offlineCtx.destination)
    source.start(0)

    const renderedBuffer = await offlineCtx.startRendering()
    const wavBlob = audioBufferToWav(renderedBuffer)
    const base64Data = await blobToBase64(wavBlob)

    audioCtx.close().catch(() => {})

    return {
      base64Data,
      mimeType: 'audio/wav',
      duration: targetDuration,
      blobSize: wavBlob.size,
    }
  } catch (err) {
    console.error('[Audio Extraction Error]', err)
    throw new Error(`Failed to extract audio from video: ${err.message}`)
  }
}
