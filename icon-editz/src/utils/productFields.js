// Compatibility readers for product records created before payment/download
// fields were normalized. Keep these as the only readers used by admin UI.
export const getProductPaymentLink = (product = {}) =>
  product.payment_link_url ||
  product.paymentLinkUrl ||
  product.payment_link ||
  product.paymentLink ||
  product.razorpay_payment_link_url ||
  product.razorpayPaymentLinkUrl ||
  product.razorpay_payment_link ||
  product.payment_url ||
  ''

export const getPrivateDownloadUrl = (product = {}) =>
  product.privateDownloadUrl ||
  product.private_download_url ||
  product.downloadUrl ||
  product.zip_path ||
  product.download_url ||
  product.drive_url ||
  product.google_drive_url ||
  ''
