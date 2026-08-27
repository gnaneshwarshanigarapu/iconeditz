import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useCreateOrder } from '../../hooks/mutations/useCreateOrder'
import { useVerifyPayment } from '../../hooks/mutations/useVerifyPayment'
import { trackMetaInitiateCheckout, trackMetaPurchase } from '../../lib/metaPixel'
import { trackGA4BeginCheckout, trackGA4Purchase } from '../../lib/ga4'
import { trackGaCommerce } from '../../utils/tracking'
import { api } from '../../services/api'
import { executeAssetDownload } from '../../utils/downloadHelper'
import { trackIntentEvent } from '../../services/marketingApi'
import { Loader2, CheckCircle2, Download, Mail, ExternalLink } from 'lucide-react'

export const prefetchRazorpayScript = () => {
  if (typeof window === 'undefined' || window.Razorpay) return
  const script = document.createElement('script')
  script.src = 'https://checkout.razorpay.com/v1/checkout.js'
  script.async = true
  document.head.appendChild(script)
}

export default function CheckoutModal({ product, onClose }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.user_metadata?.full_name || user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('');
  const [purchase, setPurchase] = useState(null)
  const [copiedPaymentId, setCopiedPaymentId] = useState(false)
  const createOrder = useCreateOrder()
  const verifyPayment = useVerifyPayment()

  useEffect(() => {
    prefetchRazorpayScript()
  }, [])

  const amount = product.discountPrice || product.price;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const reportFailedAttempt = (razorpayOrderId, errDetails) => {
    api.post('/api/payment-attempts', {
      razorpay_order_id: razorpayOrderId,
      amount: amount,
      currency: 'INR',
      status: 'failed',
      customer_name: formData.name,
      customer_email: formData.email,
      customer_phone: formData.phone,
      error_code: errDetails?.code || 'BAD_REQUEST_PAYMENT_TIMED_OUT',
      error_description: errDetails?.description || errDetails?.reason || 'Customer - Payment Timed Out',
    }).catch(() => {})
  }

  const loadRazorpay = async () => {
    setStatusMessage('Initializing secure payment...');
    setStatusType('info');
    setLoading(true);

    try {
      if (!window.Razorpay) throw new Error('Razorpay Checkout is initializing. Please try again in a moment.')

      const razorpayOrder = await createOrder.mutateAsync({ productId: product.id, name: formData.name, email: formData.email, phone: formData.phone })
      trackMetaInitiateCheckout(product)
      trackGA4BeginCheckout(product)
      trackGaCommerce('begin_checkout', product)
      trackIntentEvent({
        productId: product.id,
        productName: product.title,
        price: amount,
        eventType: 'checkout_started',
        customerEmail: formData.email,
        customerPhone: formData.phone,
      })
      if (!razorpayOrder.key_id || !razorpayOrder.order_id || !razorpayOrder.amount || !razorpayOrder.currency) throw new Error('Payment initialization failed.')

      let paymentReceived = false;
      const options = {
        key: razorpayOrder.key_id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Icon Editz',
        description: `Purchase of ${product.title}`,
        order_id: razorpayOrder.order_id,
        handler: async function (response) {
          paymentReceived = true;
          setStatusMessage('Verifying payment...');
          try {
            const verifyData = await verifyPayment.mutateAsync({ razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature })
            if (verifyData.success) {
              setPurchase({
                ...verifyData,
                razorpayPaymentId: verifyData.razorpayPaymentId || verifyData.razorpay_payment_id || response.razorpay_payment_id,
                razorpayOrderId: verifyData.razorpayOrderId || verifyData.razorpay_order_id || response.razorpay_order_id,
              })
              trackMetaPurchase(product, { amount: verifyData.amount ?? amount }, verifyData.eventId)
              trackGA4Purchase(product, { amount: verifyData.amount ?? amount }, verifyData.orderId)
              trackGaCommerce('purchase', product, verifyData.orderId)
              trackIntentEvent({
                productId: product.id,
                productName: product.title,
                price: amount,
                eventType: 'purchase_completed',
                customerEmail: formData.email,
                customerPhone: formData.phone,
              })
              setStatusMessage('Payment verified! Your download is ready.')
              setStatusType('success');
            } else {
              throw new Error(verifyData.message || 'Payment verification failed.');
            }
          } catch (err) {
            reportFailedAttempt(razorpayOrder.order_id, { code: 'VERIFICATION_FAILED', description: err.message })
            setStatusMessage(err.message || 'Unable to verify payment. Please try again.');
            setStatusType('error');
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#9D5CFF'
        },
        modal: {
          ondismiss: () => {
            if (paymentReceived) return;
            setLoading(false);
            reportFailedAttempt(razorpayOrder.order_id, { code: 'BAD_REQUEST_PAYMENT_TIMED_OUT', description: 'Customer - Payment Timed Out' })
            setStatusMessage('Payment cancelled.');
            setStatusType('info');
          },
        },
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response){
        reportFailedAttempt(razorpayOrder.order_id, response?.error || { code: 'BAD_REQUEST_PAYMENT_TIMED_OUT', description: 'Customer - Payment Timed Out' })
        setStatusMessage('Payment could not be completed.');
        setStatusType('error');
        setLoading(false);
      });

      rzp1.open();
      setLoading(false);
      setStatusMessage('');

    } catch (err) {
      setStatusMessage(err.message || 'Payment service is temporarily unavailable.');
      setStatusType('error');
      setLoading(false);
    }
  };

  const driveUrl = purchase?.downloadUrl || product?.downloadUrl || product?.zip_path || null

  const handleCopyPaymentId = (text) => {
    if (!text || text === 'Processing...') return
    navigator.clipboard.writeText(text)
    setCopiedPaymentId(true)
    setTimeout(() => setCopiedPaymentId(false), 2000)
  }

  const displayRazorpayOrderId = purchase?.razorpayOrderId || purchase?.razorpay_order_id || null

  const rawPaymentId = purchase?.razorpayPaymentId || purchase?.razorpay_payment_id || purchase?.paymentId
  const displayPaymentId =
    rawPaymentId &&
    rawPaymentId !== 'undefined' &&
    rawPaymentId !== 'null' &&
    rawPaymentId !== 'N/A' &&
    rawPaymentId !== ''
      ? rawPaymentId
      : 'Processing...'

  useEffect(() => {
    if (statusType === 'success' && purchase && displayPaymentId === 'Processing...') {
      console.warn('[Payment Modal] Payment is confirmed but Payment ID is missing or pending backend response:', purchase)
    }
  }, [statusType, purchase, displayPaymentId])

  const r2UrlOrKey =
    purchase?.r2Url ||
    purchase?.r2_url ||
    product?.r2Url ||
    product?.downloadKey ||
    product?.download_key ||
    product?.r2_object_key ||
    (purchase?.downloadUrl && !purchase?.downloadUrl?.includes('drive.google.com') ? purchase.downloadUrl : null) ||
    (product?.downloadUrl && !product?.downloadUrl?.includes('drive.google.com') ? product.downloadUrl : null)

  const hasDriveOption = Boolean(driveUrl)
  const hasR2Option = Boolean(r2UrlOrKey)
  const hasNeitherOption = !hasDriveOption && !hasR2Option

  const handleDriveDownloadClick = async () => {
    setDownloading(true)
    try {
      let targetDriveUrl = driveUrl
      if (!targetDriveUrl && purchase?.orderId) {
        setStatusMessage('Fetching Google Drive link...')
        const res = await api.get(`/api/downloads?orderId=${purchase.orderId}`)
        targetDriveUrl = res.data?.driveUrl || res.data?.downloadUrl
      }
      await executeAssetDownload({
        downloadUrl: targetDriveUrl,
        filename: product?.title || 'asset',
      })
      setStatusMessage('Opening Google Drive...')
      setStatusType('success')
    } catch (err) {
      setStatusMessage(err.message || 'Unable to open Google Drive link.')
      setStatusType('error')
    } finally {
      setDownloading(false)
    }
  }

  const handleR2DownloadClick = async () => {
    setDownloading(true)
    try {
      let targetR2Url = purchase?.r2Url || (r2UrlOrKey && r2UrlOrKey.startsWith('http') ? r2UrlOrKey : null)
      await executeAssetDownload({
        downloadUrl: targetR2Url,
        fetchDownloadUrl: async () => {
          if (!purchase?.orderId) return null
          setStatusMessage('Generating secure download link...')
          const res = await api.get(`/api/downloads?orderId=${purchase.orderId}`)
          return res.data?.r2Url || res.data?.downloadUrl || null
        },
        filename: product?.title || 'asset',
      })
      setStatusMessage('Download started!')
      setStatusType('success')
    } catch (err) {
      setStatusMessage(err.message || 'Download failed. Please try again.')
      setStatusType('error')
    } finally {
      setDownloading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      setStatusMessage('Please fill all required fields');
      setStatusType('error');
      return;
    }
    loadRazorpay();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-surface rounded-2xl border border-white/10 w-full max-w-md overflow-hidden shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-white transition-colors"
          disabled={loading || downloading}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="p-6">
          {statusType !== 'success' && (
            <>
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-2xl font-bold text-white">
                  {user ? 'Secure Checkout' : 'Guest Checkout'}
                </h2>
              </div>

              {user && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300 border border-violet-500/20 mb-3">
                  🔒 Authenticated as {user.email}
                </div>
              )}

              <p className="text-text-muted text-sm mb-6">You are purchasing <strong className="text-white">{product.title}</strong> for Rs. {amount}</p>
            </>
          )}

          {statusMessage && statusType !== 'success' && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm mb-4 ${
              statusType === 'error' ? 'bg-red-500/20 text-red-200 border border-red-500/50' : 
              'bg-blue-500/20 text-blue-200 border border-blue-500/50'
            }`}>
              {loading && <Loader2 className="h-4 w-4 animate-spin text-violet-400" />}
              <span>{statusMessage}</span>
            </div>
          )}

          {statusType !== 'success' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Full Name *</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full bg-surface-dark border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="John Doe" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Email Address *</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full bg-surface-dark border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="john@example.com" />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Mobile Number *</label>
                <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} pattern="[0-9]{10}" title="Please enter a valid 10-digit mobile number" className="w-full bg-surface-dark border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="9876543210" />
              </div>

              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl mt-6 transition-all disabled:opacity-60 shadow-lg">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Initializing secure payment...</span>
                  </>
                ) : (
                  `Pay Rs. ${amount}`
                )}
              </button>
            </form>
          )}

          {statusType === 'success' && purchase && (
            <div className="space-y-5 text-sm">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-100 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 text-xl font-bold">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                  <span>Payment Successful</span>
                </div>
                <div className="space-y-2 pt-2 text-sm text-emerald-200/90">
                  <p className="flex justify-between items-center">
                    <span className="text-text-muted">Order ID:</span>
                    <code className="text-xs bg-black/40 px-2 py-0.5 rounded text-emerald-300 font-mono select-all">
                      {purchase.orderId || 'Processing...'}
                    </code>
                  </p>
                  {displayRazorpayOrderId && (
                    <p className="flex justify-between items-center">
                      <span className="text-text-muted">Razorpay Order ID:</span>
                      <code className="text-xs bg-black/40 px-2 py-0.5 rounded text-emerald-300 font-mono select-all">
                        {displayRazorpayOrderId}
                      </code>
                    </p>
                  )}
                  <p className="flex justify-between items-center">
                    <span className="text-text-muted">Payment ID:</span>
                    <span className="inline-flex items-center gap-1.5">
                      <code className="text-xs bg-black/40 px-2 py-0.5 rounded text-emerald-300 font-mono select-all">
                        {displayPaymentId}
                      </code>
                      {displayPaymentId !== 'Processing...' && (
                        <button
                          type="button"
                          onClick={() => handleCopyPaymentId(displayPaymentId)}
                          className="text-[10px] bg-white/10 hover:bg-white/20 text-emerald-200 px-1.5 py-0.5 rounded transition-colors font-medium"
                          title="Copy Payment ID"
                        >
                          {copiedPaymentId ? '✓ Copied' : 'Copy'}
                        </button>
                      )}
                    </span>
                  </p>
                  <p className="flex justify-between items-center">
                    <span className="text-text-muted">Product:</span>
                    <strong className="text-white">{purchase.product || product.title}</strong>
                  </p>
                  <p className="flex justify-between items-center">
                    <span className="text-text-muted">Amount Paid:</span>
                    <strong className="text-white">₹{purchase.amount ?? amount}</strong>
                  </p>
                  <p className="flex justify-between items-center">
                    <span className="text-text-muted">Customer Email:</span>
                    <strong className="text-white font-mono">{purchase.customerEmail || formData.email}</strong>
                  </p>
                </div>
                <div className="pt-3 border-t border-emerald-500/20 text-xs font-medium text-emerald-200 flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-emerald-300 shrink-0" />
                  <span>A copy of your download link has also been sent to your email.</span>
                </div>
              </div>

              {hasNeitherOption ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs font-medium text-amber-200 text-center space-y-1">
                  <p className="font-bold text-sm">Download is not available yet. Please contact support.</p>
                  <p className="text-amber-300/80">Contact us at support@iconeditz.com for assistance.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {hasDriveOption && (
                    <button
                      type="button"
                      onClick={handleDriveDownloadClick}
                      disabled={downloading}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-blue-400/30 bg-blue-600/20 hover:bg-blue-600/30 py-3.5 px-4 font-bold text-blue-100 shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                    >
                      <ExternalLink className="h-5 w-5 text-blue-300 shrink-0" />
                      <span>Download from Google Drive</span>
                    </button>
                  )}

                  {hasR2Option && (
                    <button
                      type="button"
                      onClick={handleR2DownloadClick}
                      disabled={downloading}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 py-3.5 px-4 font-bold text-white shadow-xl shadow-violet-600/25 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                    >
                      {downloading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin shrink-0" />
                          <span>Securing Download...</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-5 w-5 shrink-0" />
                          <span>Download File</span>
                        </>
                      )}
                    </button>
                  )}

                  <button onClick={onClose} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-surface-dark py-3.5 font-medium text-white transition-colors hover:bg-white/10">
                    🏠 Back to Store
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
