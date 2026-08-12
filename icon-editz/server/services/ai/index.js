// server/services/ai/index.js
import { generateCaptionWithGemini } from './gemini.js'

/**
 * Unified AI Caption Provider Interface
 * Abstraction layer decoupling business API from specific AI model provider.
 */
export async function generateCaption(options, provider = 'gemini') {
  switch (provider.toLowerCase()) {
    case 'gemini':
    default:
      return generateCaptionWithGemini(options)
  }
}
