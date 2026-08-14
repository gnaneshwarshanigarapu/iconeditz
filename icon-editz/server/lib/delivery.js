import { Resend } from 'resend'
import { createSignedR2DownloadUrl } from './r2.js'
import { supabaseAdmin } from './supabaseAdmin.js'

const safeFileName = (name) => (name || 'download').replace(/[^a-zA-Z0-9._-]/g, '-')

export async function createDelivery(order) {
  const prod = order.products || {}

  // 1. Identify Google Drive link
  let driveUrl =
    order.drive_url ||
    prod.drive_url ||
    prod.google_drive_url ||
    prod.googleDriveLink ||
    prod.driveLink ||
    null

  const rawZip = prod.zip_path || order.zip_path || prod.download_url || order.download_url || ''
  if (!driveUrl && (rawZip.includes('drive.google.com') || rawZip.includes('dropbox.com') || rawZip.includes('mega.nz') || rawZip.includes('onedrive.live.com') || rawZip.includes('mediafire.com'))) {
    driveUrl = rawZip
  }

  // 2. Identify R2 File Key or R2 URL
  let r2Key =
    prod.download_key ||
    order.download_key ||
    prod.r2_object_key ||
    order.r2_object_key ||
    null

  if (!r2Key && rawZip && !rawZip.includes('drive.google.com') && !rawZip.includes('dropbox.com') && !rawZip.includes('mega.nz')) {
    r2Key = rawZip
  }

  const filename = prod.download_filename || prod.original_filename || order.product_name || 'asset'

  console.log(`[Delivery] Processing order ${order.id} for product '${order.product_name || prod.title}'`, {
    order_id: order.id,
    drive_url: driveUrl,
    r2_key: r2Key,
    filename,
  })

  let r2DownloadUrl = null
  let expiresAt = null

  if (r2Key) {
    if (r2Key.startsWith('http://') || r2Key.startsWith('https://')) {
      r2DownloadUrl = r2Key
      expiresAt = new Date(Date.now() + 86400000).toISOString()
    } else {
      // Cloudflare R2 presigned URL
      try {
        if (process.env.R2_ENDPOINT && process.env.R2_ACCESS_KEY_ID) {
          console.log(`[Delivery] Generating Cloudflare R2 signed URL for key: ${r2Key}`)
          const r2Result = await createSignedR2DownloadUrl(r2Key, filename)
          r2DownloadUrl = r2Result.downloadUrl
          expiresAt = r2Result.expiresAt
        }
      } catch (r2Error) {
        console.warn(`[Delivery] R2 signed URL generation failed, trying Supabase fallback:`, r2Error.message)
      }

      // Supabase Storage fallback
      if (!r2DownloadUrl) {
        try {
          const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'uploads'
          const expiresIn = 15 * 60
          const cleanKey = r2Key.replace(new RegExp(`^${bucket}/`), '').replace(/^\/+/, '')
          const { data, error } = await supabaseAdmin.storage
            .from(bucket)
            .createSignedUrl(cleanKey, expiresIn, { download: safeFileName(filename) })

          if (!error && data?.signedUrl) {
            r2DownloadUrl = data.signedUrl
            expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString()
          }
        } catch (supabaseError) {
          console.error(`[Delivery] Supabase Storage signed URL exception:`, supabaseError.message)
        }
      }

      if (!r2DownloadUrl) {
        const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'uploads'
        r2DownloadUrl = `${process.env.SUPABASE_URL || 'https://airzrnsiuzbdugmmcmts.supabase.co'}/storage/v1/object/public/${bucket}/${r2Key.replace(/^\/+/, '')}`
        expiresAt = new Date(Date.now() + 86400000).toISOString()
      }
    }
  }

  const primaryDownloadUrl = r2DownloadUrl || driveUrl || null

  return {
    downloadUrl: primaryDownloadUrl,
    driveUrl: driveUrl || null,
    r2Url: r2DownloadUrl || null,
    expiresAt,
  }
}

export async function sendDeliveryEmail(order, delivery) {
  const isResendEnabled = process.env.RESEND_ENABLED === 'true' || Boolean(process.env.RESEND_API_KEY)
  const apiKey = process.env.RESEND_API_KEY

  if (!isResendEnabled || !apiKey) {
    console.log('[Email Sending] RESEND_API_KEY is not configured. Email skipped.')
    return { skipped: true, message: 'Email unconfigured' }
  }

  // Idempotency check: Do not send duplicate email if already sent
  if (order.email_status === 'sent' || order.payment_success_email_sent_at) {
    console.log(`[Email Sending] Email already sent for order ${order.id}. Skipping.`)
    return { skipped: true, message: 'Email already sent' }
  }

  const resend = new Resend(apiKey)
  const recipient = order.customer_email || order.user_email || order.email
  if (!recipient || !recipient.includes('@')) {
    console.warn(`[Email Sending] Invalid or missing customer email for order ${order.id}. Skipped.`)
    return { skipped: true, message: 'Invalid recipient email' }
  }

  const customerName = order.customer_name || order.name || 'Valued Customer'
  const productName = order.product_name || order.products?.title || 'Creative Asset'
  const amountPaid = order.amount ?? order.total_amount ?? 0
  const displayOrderId = order.razorpay_order_id || order.order_id || order.id
  const displayPaymentId = order.razorpay_payment_id || order.payment_id || 'N/A'
  const downloadLink = delivery?.downloadUrl || delivery?.driveUrl || delivery?.r2Url || '#'
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Icon Editz <orders@iconeditz.com>'

  const dateStr = order.created_at
    ? new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  console.log(`[Email Sending] Sending payment success email to ${recipient} for order ${displayOrderId}...`)

  const sendEmailAttempt = async () => {
    return resend.emails.send({
      from: fromEmail,
      to: [recipient],
      subject: 'Payment Successful — Icon Editz',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0b0717; color: #ffffff; padding: 32px; border-radius: 16px; max-w: 600px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #8B4DFF; font-size: 24px; margin: 0; font-weight: bold;">ICON EDITZ</h1>
            <p style="color: #22c55e; font-size: 18px; font-weight: bold; margin-top: 8px;">Payment Successful ✓</p>
          </div>

          <p style="font-size: 15px; color: #e2e8f0; margin-bottom: 20px;">Hi ${customerName},</p>
          <p style="font-size: 15px; color: #cbd5e1;">Thank you for your purchase!</p>

          <table style="width: 100%; border-collapse: collapse; margin: 24px 0; background-color: #110d18; border-radius: 12px; padding: 16px; border: 1px solid #292033;">
            <tr style="border-b: 1px solid #292033;">
              <td style="padding: 10px 16px; color: #94a3b8; font-size: 13px;">Product</td>
              <td style="padding: 10px 16px; font-weight: bold; color: #ffffff; font-size: 13px; text-align: right;">${productName}</td>
            </tr>
            <tr style="border-b: 1px solid #292033;">
              <td style="padding: 10px 16px; color: #94a3b8; font-size: 13px;">Amount Paid</td>
              <td style="padding: 10px 16px; font-weight: bold; color: #ffffff; font-size: 13px; text-align: right;">₹${amountPaid}</td>
            </tr>
            <tr style="border-b: 1px solid #292033;">
              <td style="padding: 10px 16px; color: #94a3b8; font-size: 13px;">Order ID</td>
              <td style="padding: 10px 16px; font-family: monospace; color: #8B4DFF; font-size: 12px; text-align: right;">${displayOrderId}</td>
            </tr>
            <tr style="border-b: 1px solid #292033;">
              <td style="padding: 10px 16px; color: #94a3b8; font-size: 13px;">Payment ID</td>
              <td style="padding: 10px 16px; font-family: monospace; color: #8B4DFF; font-size: 12px; text-align: right;">${displayPaymentId}</td>
            </tr>
            <tr style="border-b: 1px solid #292033;">
              <td style="padding: 10px 16px; color: #94a3b8; font-size: 13px;">Status</td>
              <td style="padding: 10px 16px; font-weight: bold; color: #22c55e; font-size: 13px; text-align: right;">PAID</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; color: #94a3b8; font-size: 13px;">Date</td>
              <td style="padding: 10px 16px; color: #cbd5e1; font-size: 13px; text-align: right;">${dateStr}</td>
            </tr>
          </table>

          <p style="font-size: 15px; color: #ffffff; font-weight: bold; margin-bottom: 20px;">Your purchase is ready.</p>

          ${downloadLink && downloadLink !== '#' ? `
            <div style="margin: 28px 0; text-align: center;">
              <a href="${downloadLink}" style="background-color: #8B4DFF; color: #ffffff; padding: 14px 32px; text-decoration: none; font-weight: bold; border-radius: 12px; display: inline-block; font-size: 14px; shadow: 0 4px 12px rgba(139,77,255,0.4);">Download Your Files</a>
            </div>
            <p style="font-size: 12px; color: #94a3b8; margin-top: 16px;">If the button does not work, use: <br /><a href="${downloadLink}" style="color: #8B4DFF; word-break: break-all;">${downloadLink}</a></p>
          ` : `
            <p style="font-size: 14px; color: #fef08a;">Your purchase is confirmed. Please contact support@iconeditz.com if you need assistance retrieving your file.</p>
          `}

          <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 24px 0;" />
          <p style="font-size: 12px; color: #64748b; margin-bottom: 4px;">Please keep your Order ID and Payment ID for future download assistance.</p>
          <p style="font-size: 12px; color: #64748b; margin: 0;">Icon Editz • Premium Creative Assets • Questions? Contact support@iconeditz.com</p>
        </div>
      `,
      text: `ICON EDITZ\n\nPayment Successful ✓\n\nHi ${customerName},\nThank you for your purchase!\n\nProduct: ${productName}\nAmount Paid: ₹${amountPaid}\nOrder ID: ${displayOrderId}\nPayment ID: ${displayPaymentId}\nStatus: PAID\nDate: ${dateStr}\n\nYour purchase is ready.\n\nDownload Your Files:\n${downloadLink}\n\nPlease keep your Order ID and Payment ID for future download assistance.\n\nSupport: support@iconeditz.com`,
    })
  }

  try {
    const result = await sendEmailAttempt()
    if (result.error) {
      console.warn(`[Email Sending] Attempt 1 failed: ${result.error.message}. Retrying in 1s...`)
      await new Promise((r) => setTimeout(r, 1000))
      const retryResult = await sendEmailAttempt()
      if (retryResult.error) {
        throw new Error(retryResult.error.message || 'Failed to send email via Resend after retry')
      }
      console.log(`[Email Sending] SUCCESS on retry 2 for ${recipient}!`)
    } else {
      console.log(`[Email Sending] SUCCESS on attempt 1 for ${recipient}!`)
    }

    // Mark email as sent in orders table
    Promise.resolve(
      supabaseAdmin.from('orders').update({
        email_status: 'sent',
        payment_success_email_sent_at: new Date().toISOString(),
      }).eq('id', order.id)
    ).catch(() => {})

    return result
  } catch (err) {
    console.error(`[Email Sending] FAILED for ${recipient}:`, err.message)
    throw err
  }
}
