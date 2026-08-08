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
  const isResendEnabled = process.env.RESEND_ENABLED === 'true'
  const apiKey = process.env.RESEND_API_KEY

  if (!isResendEnabled || !apiKey) {
    console.log('[Email Sending] RESEND_ENABLED is false or RESEND_API_KEY is not configured. Email skipped.')
    return { skipped: true, message: 'Email disabled or unconfigured' }
  }

  const resend = new Resend(apiKey)
  const recipient = order.customer_email
  const customerName = order.customer_name || 'valued customer'
  const productName = order.product_name || 'your purchased creative asset'
  const downloadLink = delivery?.downloadUrl || '#'
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Icon Editz <orders@iconeditz.com>'

  console.log(`[Email Sending] Initiating delivery email to ${recipient} via Resend...`)

  const sendEmailAttempt = async () => {
    return resend.emails.send({
      from: fromEmail,
      to: [recipient],
      subject: `Your Purchase: ${productName} - Icon Editz`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0b0717; color: #ffffff; padding: 32px; border-radius: 16px;">
          <h2 style="color: #a855f7; margin-bottom: 16px;">Thank you for your purchase!</h2>
          <p style="font-size: 16px; color: #e2e8f0;">Hi ${customerName},</p>
          <p style="font-size: 15px; color: #cbd5e1;">Your payment for <strong>${productName}</strong> was successful.</p>
          ${delivery?.downloadUrl ? `
            <div style="margin: 28px 0;">
              <a href="${downloadLink}" style="background-color: #7c3aed; color: #ffffff; padding: 14px 28px; text-decoration: none; font-weight: bold; border-radius: 9999px; display: inline-block;">⬇ Download Your File</a>
            </div>
            <p style="font-size: 12px; color: #94a3b8;">This secure download link expires in 15 minutes. You can also generate fresh download links anytime from your dashboard.</p>
          ` : `
            <p style="font-size: 14px; color: #fef08a;">Your purchase is confirmed. Please contact support@iconeditz.com if you need assistance retrieving your file.</p>
          `}
          <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 24px 0;" />
          <p style="font-size: 12px; color: #64748b;">Icon Editz • Premium Video Editing & Motion Graphics<br />Questions? Contact support@iconeditz.com</p>
        </div>
      `,
      text: `Hi ${customerName},\n\nThank you for purchasing ${productName}!\n\nDownload your file here:\n${downloadLink}\n\nNeed help? Contact support@iconeditz.com`,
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
      return retryResult
    }
    console.log(`[Email Sending] SUCCESS on attempt 1 for ${recipient}!`)
    return result
  } catch (err) {
    console.error(`[Email Sending] FAILED for ${recipient}:`, err.message)
    throw err
  }
}
