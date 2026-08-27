import auth from '../server/api/auth.js'
import products from '../server/api/products.js'
import categories from '../server/api/categories.js'
import cms from '../server/api/cms.js'
import orders from '../server/api/orders.js'
import customers from '../server/api/customers.js'
import paymentAttempts from '../server/api/payment-attempts.js'
import downloads from '../server/api/downloads.js'
import uploads from '../server/api/uploads.js'
import settings from '../server/api/settings.js'
import newsletter from '../server/api/newsletter.js'
import admin from '../server/api/admin.js'
import hireRequests from '../server/api/hire-requests.js'
import health from '../server/api/health.js'
import razorpayWebhook from '../server/api/webhooks/razorpay.js'
import chat from '../server/api/chat.js'
import aiAdmin from '../server/api/ai-admin.js'
import captions from '../server/api/captions.js'
import adminUsers from '../server/api/admin-users.js'
import tracking from '../server/api/tracking.js'
import marketing from '../server/api/marketing.js'
import visitors from '../server/api/visitors.js'

import fs from 'node:fs'
import path from 'node:path'

try {
  const src = path.join(process.cwd(), 'public', 'og-image.png')
  const dstDir = path.join(process.cwd(), 'public', 'assets', 'images')
  const dst = path.join(dstDir, 'og-icon-editz.png')
  if (fs.existsSync(src) && !fs.existsSync(dst)) {
    fs.mkdirSync(dstDir, { recursive: true })
    fs.copyFileSync(src, dst)
  }
} catch { /* ignore */ }

export const config = { api: { bodyParser: false } }

const handlers = {
  auth,
  products,
  categories,
  cms,
  orders,
  customers,
  'payment-attempts': paymentAttempts,
  downloads,
  uploads,
  settings,
  newsletter,
  admin,
  'hire-requests': hireRequests,
  health,
  webhook: razorpayWebhook,
  webhooks: razorpayWebhook,
  chat,
  'ai-admin': aiAdmin,
  captions,
  'admin-users': adminUsers,
  tracking,
  marketing,
  visitors,
  'analytics/visitor': visitors,
}

const parseJsonBody = async (req) => {
  if (req.body !== undefined && req.body !== null) return
  if (req.method === 'GET' || req.headers['content-type']?.includes('multipart/form-data')) return
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const text = Buffer.concat(chunks).toString('utf8')
  req.body = text ? JSON.parse(text) : {}
}

export default async function handler(req, res) {
  let rawRoute = req.query.route
  if (Array.isArray(rawRoute)) {
    rawRoute = rawRoute.find((r) => r.includes('/')) || rawRoute[rawRoute.length - 1] || ''
  }
  const route = String(rawRoute || '').replace(/^\/+|\/+$/g, '')
  const [resource, id] = route.split('/')
  const endpoint = handlers[resource]
  if (!endpoint) return res.status(404).json({ success: false, message: 'API endpoint not found' })
  if (resource === 'products' && id && !req.query.id) req.query.id = decodeURIComponent(id)
  try {
    await parseJsonBody(req)
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid JSON request body' })
  }
  return endpoint(req, res)
}
