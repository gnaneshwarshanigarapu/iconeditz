/**
 * Helper module for managing asset downloads and cloud drive links.
 */

/**
 * Normalizes Google Drive and external cloud URLs for direct opening or direct downloading.
 * Convetrs Google Drive view/open file links into direct export download links where possible.
 */
export function getOptimizedDownloadUrl(url) {
  if (!url || typeof url !== 'string') return url
  const trimmed = url.trim()

  // Convert Google Drive view or open file link to direct export link
  // Matches: https://drive.google.com/file/d/{FILE_ID}/view... or https://drive.google.com/open?id={FILE_ID}
  const driveFileMatch =
    trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/)

  if (driveFileMatch && driveFileMatch[1]) {
    const fileId = driveFileMatch[1]
    return `https://drive.google.com/uc?export=download&id=${fileId}`
  }

  return trimmed
}

/**
 * Triggers a file download or opens a Google Drive / external cloud link.
 * Gracefully circumvents browser popup blockers when async URL fetching is required.
 */
export async function executeAssetDownload({ downloadUrl, fetchDownloadUrl, filename = 'asset' }) {
  let targetWin = null

  // If downloadUrl is not immediately available, pre-open a blank window synchronously
  // to avoid browser popup blockers after an async network request.
  if (!downloadUrl && typeof fetchDownloadUrl === 'function') {
    try {
      targetWin = window.open('about:blank', '_blank')
      if (targetWin) {
        targetWin.document.title = 'Preparing Download...'
        targetWin.document.body.innerHTML = `
          <div style="font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #0b0717; color: #ffffff;">
            <div style="text-align: center;">
              <div style="border: 3px solid rgba(255,255,255,0.15); border-top-color: #a855f7; border-radius: 50%; width: 44px; height: 44px; animation: spin 0.8s linear infinite; margin: 0 auto 16px;"></div>
              <p style="font-size: 16px; font-weight: 600;">Securing your download link...</p>
              <p style="font-size: 13px; color: #94a3b8; margin-top: 6px;">Please wait while we redirect to your file.</p>
            </div>
            <style>@keyframes spin { to { transform: rotate(360deg); } }</style>
          </div>
        `
      }
    } catch (e) {
      console.warn('[Download Helper] Could not pre-open window:', e)
    }
  }

  try {
    let finalUrl = downloadUrl
    if (!finalUrl && typeof fetchDownloadUrl === 'function') {
      finalUrl = await fetchDownloadUrl()
    }

    if (!finalUrl) {
      if (targetWin) targetWin.close()
      throw new Error('No downloadable file or Google Drive link is attached to this asset.')
    }

    const optimizedUrl = getOptimizedDownloadUrl(finalUrl)

    const isExternalCloud =
      optimizedUrl.includes('drive.google.com') ||
      optimizedUrl.includes('docs.google.com') ||
      optimizedUrl.includes('dropbox.com') ||
      optimizedUrl.includes('mega.nz') ||
      optimizedUrl.includes('onedrive.live.com') ||
      optimizedUrl.includes('1drv.ms') ||
      optimizedUrl.includes('mediafire.com') ||
      optimizedUrl.includes('icloud.com')

    if (targetWin) {
      // Pre-opened window exists: redirect it directly to optimizedUrl
      targetWin.location.href = optimizedUrl
    } else {
      if (isExternalCloud) {
        const win = window.open(optimizedUrl, '_blank')
        if (!win) {
          window.location.href = optimizedUrl
        }
      } else {
        const link = document.createElement('a')
        link.href = optimizedUrl
        link.download = filename || 'asset'
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        document.body.appendChild(link)
        link.click()
        link.remove()
      }
    }

    return optimizedUrl
  } catch (err) {
    if (targetWin) targetWin.close()
    throw err
  }
}
