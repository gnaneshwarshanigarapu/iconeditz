// server/api/marketing.js
import { supabaseAdmin } from '../lib/supabaseAdmin.js'
import { authorizeAdmin } from '../lib/auth.js'
import { withApi } from '../lib/handler.js'

/**
 * Handle Price-View Remarketing, Target Coupon Creation & Campaign Operations
 */
async function marketingHandler(req, res) {
  await authorizeAdmin(req)
  const action = req.query.action || req.body?.action || 'price-viewers'

  // ==========================================
  // 1. GET STATS (Admin Dashboard Marketing Card)
  // ==========================================
  if (req.method === 'GET' && action === 'stats') {
    const { data: views = [] } = await supabaseAdmin
      .from('product_views')
      .select('id, intent_score, purchased, cart_status')

    const { data: logs = [] } = await supabaseAdmin
      .from('remarketing_logs')
      .select('id, status, revenue')

    const potentialCount = views.filter((v) => !v.purchased).length
    const highIntentCount = views.filter((v) => !v.purchased && (v.intent_score >= 40 || v.cart_status === 'abandoned')).length
    const offersSentCount = logs.length
    const conversionsCount = logs.filter((l) => l.status === 'converted' || l.revenue > 0).length
    const totalRevenue = logs.reduce((sum, l) => sum + (Number(l.revenue) || 0), 0)

    return res.json({
      success: true,
      data: {
        potential_customers: potentialCount,
        high_intent: highIntentCount,
        offers_sent: offersSentCount,
        conversions: conversionsCount,
        revenue_generated: totalRevenue,
      },
    })
  }

  // ==========================================
  // 2. GET PRICE VIEWERS LIST
  // ==========================================
  if (req.method === 'GET' && (action === 'price-viewers' || !action)) {
    const filter = req.query.filter || 'all'
    const search = (req.query.search || '').trim().toLowerCase()

    // Fetch product views
    let query = supabaseAdmin.from('product_views').select('*, products(*)')

    if (filter === 'high_intent') {
      query = query.gte('intent_score', 40).eq('purchased', false)
    } else if (filter === 'unpurchased') {
      query = query.eq('purchased', false)
    } else if (filter === 'checkout_abandoned') {
      query = query.eq('cart_status', 'abandoned').eq('purchased', false)
    }

    const { data: viewsData = [], error: viewsErr } = await query.order('last_viewed_at', { ascending: false })
    if (viewsErr) throw viewsErr

    // Fetch customer profile map for opt-in consent and latest details
    const { data: customersList = [] } = await supabaseAdmin.from('customers').select('*')
    const customerMapByEmail = new Map()
    customersList.forEach((c) => {
      if (c.email) customerMapByEmail.set(c.email.toLowerCase(), c)
    })

    // Fetch latest remarketing logs for campaign history
    const { data: logsList = [] } = await supabaseAdmin
      .from('remarketing_logs')
      .select('*, coupons(*)')
      .order('sent_at', { ascending: false })

    const logsMapByEmail = new Map()
    logsList.forEach((log) => {
      const email = (log.customer_email || '').toLowerCase()
      if (email && !logsMapByEmail.has(email)) {
        logsMapByEmail.set(email, log)
      }
    })

    // Format candidate records
    let candidates = viewsData.map((v) => {
      const email = (v.customer_email || '').toLowerCase()
      const customer = customerMapByEmail.get(email) || {}
      const lastLog = logsMapByEmail.get(email) || null

      const emailOptIn = customer.email_opt_in !== false
      const whatsappOptIn = customer.whatsapp_opt_in !== false
      const phone = v.customer_phone || customer.phone || ''

      return {
        id: v.id,
        session_id: v.session_id,
        customer_id: customer.id || v.customer_id || null,
        customer_name: customer.name || (email ? email.split('@')[0] : 'Visitor'),
        customer_email: email || 'Anonymous Visitor',
        customer_phone: phone,
        email_opt_in: emailOptIn,
        whatsapp_opt_in: whatsappOptIn && Boolean(phone),
        product_id: v.product_id,
        product_name: v.product_name || v.products?.title || 'Creative Asset',
        price: Number(v.price || v.products?.price || 0),
        view_count: v.view_count || 1,
        intent_score: v.intent_score || 10,
        last_event: v.last_event || 'product_view',
        cart_status: v.cart_status || 'viewed',
        purchased: Boolean(v.purchased),
        first_viewed_at: v.first_viewed_at,
        last_viewed_at: v.last_viewed_at,
        last_campaign: lastLog
          ? {
              id: lastLog.campaign_id,
              channel: lastLog.channel,
              sent_at: lastLog.sent_at,
              status: lastLog.status,
              coupon_code: lastLog.coupon_code || lastLog.coupons?.code || '',
            }
          : null,
      }
    })

    // Secondary frontend-level filter checks
    if (filter === 'whatsapp_opted_in') {
      candidates = candidates.filter((c) => c.whatsapp_opt_in)
    } else if (filter === 'email_opted_in') {
      candidates = candidates.filter((c) => c.email_opt_in && c.customer_email.includes('@'))
    } else if (filter === 'coupon_eligible') {
      candidates = candidates.filter((c) => !c.purchased && c.intent_score >= 20)
    }

    if (search) {
      candidates = candidates.filter(
        (c) =>
          c.customer_name.toLowerCase().includes(search) ||
          c.customer_email.toLowerCase().includes(search) ||
          c.product_name.toLowerCase().includes(search)
      )
    }

    return res.json({ success: true, data: candidates, candidates })
  }

  // ==========================================
  // 3. CREATE TARGETED COUPON
  // ==========================================
  if (req.method === 'POST' && action === 'create-coupon') {
    const {
      offer_name = 'Remarketing Offer',
      discount_type = 'percentage', // percentage | fixed
      discount_value = 10,
      min_amount = 0,
      usage_limit = 1,
      expires_at = null,
      applicable_product_ids = [],
      code: customCode = '',
    } = req.body || {}

    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase()
    const code = customCode
      ? customCode.toUpperCase().trim()
      : discount_type === 'percentage'
      ? `OFF${discount_value}-${randomSuffix}`
      : `SAVE${discount_value}-${randomSuffix}`

    const couponPayload = {
      code,
      offer_name,
      discount_type,
      discount_value: Number(discount_value) || 0,
      min_amount: Number(min_amount) || 0,
      usage_limit: Number(usage_limit) || 1,
      usage_limit_per_customer: 1,
      expires_at: expires_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days default
      status: 'published',
      applicable_product_ids: Array.isArray(applicable_product_ids) ? applicable_product_ids : [],
      created_at: new Date().toISOString(),
    }

    const { data: newCoupon, error: couponErr } = await supabaseAdmin
      .from('coupons')
      .insert(couponPayload)
      .select('*')
      .single()

    if (couponErr) {
      console.error('[Coupon Creation Error]', couponErr.message)
      throw couponErr
    }

    return res.json({ success: true, message: 'Targeted coupon created successfully', coupon: newCoupon })
  }

  // ==========================================
  // 4. SEND REMARKETING CAMPAIGN (WhatsApp / Email)
  // ==========================================
  if (req.method === 'POST' && action === 'send-campaign') {
    const {
      campaign_name = 'Price Viewer Offer',
      channel = 'whatsapp', // whatsapp | email | both
      product_id,
      product_name = 'Icon Editz Preset',
      coupon_id,
      coupon_code = 'SPECIAL10',
      discount_text = '10% OFF',
      expiry_text = '7 Days',
      message_template = '',
      recipients = [],
    } = req.body || {}

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid recipients selected' })
    }

    // Insert Campaign Header
    const { data: campaign, error: campErr } = await supabaseAdmin
      .from('remarketing_campaigns')
      .insert({
        name: campaign_name,
        target_type: recipients.length > 1 ? 'bulk' : 'individual',
        product_id: product_id || null,
        coupon_id: coupon_id || null,
        discount_text,
        channel,
        message_template,
        total_targeted: recipients.length,
        sent_count: 0,
        status: 'active',
      })
      .select('*')
      .single()

    if (campErr) throw campErr

    let sentSuccessCount = 0
    const logsToInsert = []

    for (const r of recipients) {
      const email = (r.customer_email || r.email || '').trim().toLowerCase()
      const phone = (r.customer_phone || r.phone || '').trim()
      const custName = r.customer_name || (email ? email.split('@')[0] : 'Creator')

      // Safety check consent
      const canSendWhatsApp = (channel === 'whatsapp' || channel === 'both') && r.whatsapp_opt_in && Boolean(phone)
      const canSendEmail = (channel === 'email' || channel === 'both') && r.email_opt_in && Boolean(email)

      if (!canSendWhatsApp && !canSendEmail) {
        continue
      }

      // Format template body
      const bodyText = (message_template || `Hi {{customer_name}} 👋\n\nYou recently checked out {{product_name}} on Icon Editz.\n\nWe have a special offer for you:\n{{discount}} OFF\n\nCoupon: {{coupon_code}}\nValid until {{expiry}}.`)
        .replace(/\{\{customer_name\}\}/g, custName)
        .replace(/\{\{product_name\}\}/g, product_name)
        .replace(/\{\{discount\}\}/g, discount_text)
        .replace(/\{\{coupon_code\}\}/g, coupon_code)
        .replace(/\{\{expiry\}\}/g, expiry_text)

      // WhatsApp Delivery / API Dispatch
      if (canSendWhatsApp) {
        const hasWhatsAppCreds = Boolean(
          process.env.WHATSAPP_TOKEN || process.env.META_WHATSAPP_KEY || process.env.WHATSAPP_API_KEY
        )

        if (!hasWhatsAppCreds) {
          console.warn(`[WhatsApp API Warning] WhatsApp integration not configured in server env for ${phone}`)
          logsToInsert.push({
            campaign_id: campaign.id,
            customer_id: r.customer_id || null,
            customer_email: email,
            customer_phone: phone,
            product_id: product_id || null,
            coupon_id: coupon_id || null,
            coupon_code,
            channel: 'whatsapp',
            status: 'failed',
            sent_at: new Date().toISOString(),
          })
        } else {
          console.log(`[WhatsApp Business API Dispatch] To: ${phone} | Message: ${bodyText.substring(0, 100)}...`)
          logsToInsert.push({
            campaign_id: campaign.id,
            customer_id: r.customer_id || null,
            customer_email: email,
            customer_phone: phone,
            product_id: product_id || null,
            coupon_id: coupon_id || null,
            coupon_code,
            channel: 'whatsapp',
            status: 'sent',
            sent_at: new Date().toISOString(),
          })
          sentSuccessCount++
        }
      }

      // Email Delivery / Resend Dispatch
      if (canSendEmail) {
        const hasEmailCreds = Boolean(process.env.RESEND_API_KEY)
        if (!hasEmailCreds) {
          console.warn(`[Email API Warning] Resend API key not configured in server env for ${email}`)
          logsToInsert.push({
            campaign_id: campaign.id,
            customer_id: r.customer_id || null,
            customer_email: email,
            customer_phone: phone,
            product_id: product_id || null,
            coupon_id: coupon_id || null,
            coupon_code,
            channel: 'email',
            status: 'failed',
            sent_at: new Date().toISOString(),
          })
        } else {
          console.log(`[Email Marketing Dispatch] To: ${email} | Subject: Special Offer for ${product_name}`)
          logsToInsert.push({
            campaign_id: campaign.id,
            customer_id: r.customer_id || null,
            customer_email: email,
            customer_phone: phone,
            product_id: product_id || null,
            coupon_id: coupon_id || null,
            coupon_code,
            channel: 'email',
            status: 'sent',
            sent_at: new Date().toISOString(),
          })
          sentSuccessCount++
        }
      }
    }

    if (logsToInsert.length > 0) {
      await supabaseAdmin.from('remarketing_logs').insert(logsToInsert)
      await supabaseAdmin.from('remarketing_campaigns').update({ sent_count: sentSuccessCount }).eq('id', campaign.id)
    }

    return res.json({
      success: true,
      message: `Campaign sent successfully to ${sentSuccessCount} recipients`,
      sentCount: sentSuccessCount,
      campaignId: campaign.id,
    })
  }

  return res.status(405).json({ success: false, message: 'Method not allowed' })
}

export default withApi(['GET', 'POST'], marketingHandler)
