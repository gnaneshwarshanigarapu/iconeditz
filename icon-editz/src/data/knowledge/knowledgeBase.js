/**
 * Icon Editz AI - Knowledge Base & FAQ Database
 */

export const INITIAL_FAQS = [
  {
    id: 'faq-1',
    category: 'Products',
    question: 'What types of creative assets does Icon Editz offer?',
    answer: 'Icon Editz provides professional video editing presets, Premiere Pro templates, After Effects motion graphics packs, LUTs, light leaks, sound effects, 3D title assets, and Lightroom photo presets designed for video editors and content creators.',
    tags: ['products', 'presets', 'templates', 'luts', 'after effects', 'premiere pro'],
  },
  {
    id: 'faq-2',
    category: 'Products',
    question: 'Which editing software is compatible with your preset packs?',
    answer: 'Our packs support Adobe Premiere Pro, After Effects, DaVinci Resolve, Final Cut Pro, and CapCut (depending on the specific asset). Each product listing details exact software version compatibility.',
    tags: ['compatibility', 'premiere pro', 'after effects', 'davinci', 'final cut', 'capcut'],
  },
  {
    id: 'faq-3',
    category: 'Products',
    question: 'Are Icon Editz assets beginner-friendly?',
    answer: 'Yes! All presets and templates include step-by-step video installation guides and drag-and-drop workflow setups so creators of any skill level can get instant professional results.',
    tags: ['beginner', 'installation', 'guides', 'easy'],
  },
  {
    id: 'faq-4',
    category: 'Downloads',
    question: 'How do I download my purchased products?',
    answer: 'Upon successful payment, download links are instantly displayed on your order confirmation page and emailed to you. You can also re-download any past purchase by entering your Order ID in our chatbot or download lookup page.',
    tags: ['download', 'access', 'order id', 'link'],
  },
  {
    id: 'faq-5',
    category: 'Downloads',
    question: 'What should I do if my download link is not working or expired?',
    answer: 'Download links remain active securely for your account. If a link expires or fails to download, enter your Order ID into the chatbot or use the "Download Help" option to instantly regenerate a fresh secure download link.',
    tags: ['download failed', 'expired link', 'access issue'],
  },
  {
    id: 'faq-6',
    category: 'Payments',
    question: 'What payment options do you support?',
    answer: 'We support all major payment methods including UPI (Google Pay, PhonePe, Paytm), Credit/Debit Cards (Visa, Mastercard, RuPay), Net Banking, and Wallet payments via Razorpay.',
    tags: ['payment', 'upi', 'razorpay', 'cards', 'netbanking'],
  },
  {
    id: 'faq-7',
    category: 'Payments',
    question: 'What should I do if money was deducted but my order was not confirmed?',
    answer: 'If payment was deducted but you haven\'t received your order, please provide your payment reference/Razorpay ID or Order ID to our chatbot or support team. Payment statuses are verified automatically with Razorpay, and assets are fulfilled promptly once confirmed.',
    tags: ['payment failed', 'deducted', 'pending payment', 'order issue'],
  },
  {
    id: 'faq-8',
    category: 'Licensing',
    question: 'What license comes with Icon Editz products?',
    answer: 'All products come with a Commercial License allowing unlimited personal and commercial client video projects. Re-distribution, selling raw preset files, or sharing asset packages is strictly prohibited.',
    tags: ['license', 'commercial', 'rights', 'usage'],
  },
  {
    id: 'faq-9',
    category: 'Refunds',
    question: 'What is Icon Editz refund policy?',
    answer: 'Because digital goods are immediately accessible upon purchase, refunds are generally non-refundable once downloaded. However, if you experienced technical issues, duplicate charges, or defective file downloads, please contact support for immediate review.',
    tags: ['refund', 'policy', 'returns', 'duplicate payment'],
  },
  {
    id: 'faq-10',
    category: 'Orders',
    question: 'Where can I find my Order ID?',
    answer: 'Your Order ID is sent to your email after checkout and starts with "order_" or appears as a unique ID on your payment confirmation screen.',
    tags: ['order id', 'receipt', 'email'],
  },
  {
    id: 'faq-11',
    category: 'Technical Support',
    question: 'How do I hire Icon Editz for custom video editing or motion graphics?',
    answer: 'You can submit a custom project quote request via our "Hire Us" page (/hire) or select "Talk to Support" in this chatbot to discuss video editing, VFX, color grading, and custom animation services.',
    tags: ['hire', 'services', 'custom work', 'video editing'],
  },
]

export const QUICK_ACTION_PROMPTS = [
  { label: '🛍️ Find a Product', query: 'Show me your popular video editing preset packs' },
  { label: '⭐ Product Recommendation', query: 'Which preset pack is best for beginners and wedding videos?' },
  { label: '📥 Download Help', query: 'I paid for an order and need help downloading my files' },
  { label: '💳 Payment Help', query: 'My payment was deducted or failed during checkout' },
  { label: '📦 Order Help', query: 'How do I check my order status?' },
  { label: '❓ FAQ', query: 'What is your licensing and refund policy?' },
  { label: '💬 Talk to Support', query: 'I need to talk to human customer support' },
]
