// Compatibility readers for product records created before payment/download
// fields were normalized. Keep these as the only readers used by admin UI.
export const getProductPaymentLink = (product = {}) => product.payment_link_url || product.paymentLinkUrl || ''

export const getPrivateDownloadUrl = (product = {}) => product.privateDownloadUrl || product.zip_path || ''
