import React, { useEffect } from 'react'
import { useCMS } from '../hooks/useCMS'
import { initMetaPixel } from '../lib/metaPixel'
import { initGA4 } from '../lib/ga4'

const Analytics = () => {
  const { data: cmsData } = useCMS({ section: 'settings' })
  const settings = cmsData?.analytics || null

  useEffect(() => {
    if (settings) {
      // Google Analytics 4 from CMS
      if (settings.ga4MeasurementId || settings.gaId) {
        initGA4(settings.ga4MeasurementId || settings.gaId)
      }

      // Google Tag Manager
      if (settings.gtmId && !document.getElementById('gtm-script')) {
        const gtmScript = document.createElement('script')
        gtmScript.id = 'gtm-script'
        gtmScript.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${settings.gtmId}');`
        document.head.appendChild(gtmScript)

        const gtmNoScript = document.createElement('noscript')
        gtmNoScript.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${settings.gtmId}"
        height="0" width="0" style="display:none;visibility:hidden"></iframe>`
        document.body.prepend(gtmNoScript)
      }

      // Meta Pixel from CMS (re-uses initMetaPixel singleton to prevent duplicate injections)
      if (settings.metaPixelId) {
        initMetaPixel(settings.metaPixelId)
      }

      // Microsoft Clarity
      if (settings.clarityId && !document.getElementById('clarity-script')) {
        const clarityScript = document.createElement('script')
        clarityScript.id = 'clarity-script'
        clarityScript.innerHTML = `(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${settings.clarityId}");`
        document.head.appendChild(clarityScript)
      }
    }
  }, [settings])

  return null
}

export default Analytics
