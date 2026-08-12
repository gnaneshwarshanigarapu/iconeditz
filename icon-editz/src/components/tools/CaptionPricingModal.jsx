// src/components/tools/CaptionPricingModal.jsx
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiCheck, FiZap, FiShield } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 199,
    credits: 10,
    perCredit: '₹19.9 / caption',
    popular: false,
    description: 'Perfect for casual creators starting out on Reels & Shorts.',
  },
  {
    id: 'creator',
    name: 'Creator',
    price: 499,
    credits: 30,
    perCredit: '₹16.6 / caption',
    popular: true,
    description: 'Best value for active creators posting regularly.',
  },
  {
    id: 'pro_creator',
    name: 'Pro Creator',
    price: 899,
    credits: 75,
    perCredit: '₹11.9 / caption',
    popular: false,
    description: 'For power creators and agencies managing multiple pages.',
  },
  {
    id: 'studio',
    name: 'Studio',
    price: 1499,
    credits: 200,
    perCredit: '₹7.4 / caption',
    popular: false,
    description: 'Maximum credits for production studios & teams.',
  },
]

export default function CaptionPricingModal({ isOpen, onClose, onPaymentSuccess }) {
  const { user } = useAuth()
  const [loadingPlan, setLoadingPlan] = useState(null)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handlePurchase = async (plan) => {
    setError('')
    setLoadingPlan(plan.id)

    try {
      const sessionRes = await fetch('/api/captions?route=captions/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${(await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token || ''}`,
        },
        body: JSON.stringify({ plan_id: plan.id }),
      })

      const data = await sessionRes.json()
      if (!sessionRes.ok || !data.success) {
        throw new Error(data.message || 'Failed to initialize order')
      }

      const options = {
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        name: 'IconEditz AI Captions',
        description: `${plan.name} Package - ${plan.credits} Caption Credits`,
        image: '/assets/logos/icon-editz.jpg',
        order_id: data.order_id,
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/captions?route=captions/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${(await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token || ''}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.message || 'Payment verification failed')
            }

            if (onPaymentSuccess) onPaymentSuccess(verifyData)
            onClose()
          } catch (err) {
            setError(err.message || 'Payment verification failed. Please contact support.')
          } finally {
            setLoadingPlan(null)
          }
        },
        prefill: {
          email: user?.email || '',
        },
        theme: {
          color: '#9D5CFF',
        },
        modal: {
          ondismiss: () => {
            setLoadingPlan(null)
          },
        },
      }

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options)
        rzp.open()
      } else {
        throw new Error('Razorpay SDK failed to load. Please refresh.')
      }
    } catch (err) {
      setError(err.message || 'Payment initialization failed.')
      setLoadingPlan(null)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl rounded-3xl border border-primary/20 bg-surface/95 p-6 sm:p-8 shadow-glow-purple-lg backdrop-blur-xl my-8"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full text-text-muted hover:text-white hover:bg-white/10 transition"
          >
            <FiX size={24} />
          </button>

          {/* Header */}
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold uppercase tracking-wider mb-3">
              <FiZap className="animate-pulse" /> Upgrade Caption Credits
            </div>
            <h2 className="text-3xl font-extrabold text-white">Choose Your Plan</h2>
            <p className="mt-2 text-text-muted text-sm">
              Generate natural Telugu + English Tanglish captions for your Reels & Shorts. Never pay for unused time — pay only for what you generate!
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl p-6 border transition-all ${
                  plan.popular
                    ? 'border-primary bg-gradient-to-b from-primary/10 to-surface shadow-glow-purple'
                    : 'border-primary/20 bg-background/60 hover:border-primary/50'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-purple text-[10px] font-bold uppercase tracking-widest text-white shadow-md">
                    MOST POPULAR
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                  <p className="text-xs text-text-muted mb-4 min-h-[32px]">{plan.description}</p>
                  
                  <div className="mb-4">
                    <span className="text-3xl font-extrabold text-white">₹{plan.price}</span>
                    <span className="text-xs text-text-muted ml-2">/ one-time</span>
                  </div>

                  <div className="py-2 px-3 rounded-lg bg-surface/80 border border-white/5 text-center text-xs font-semibold text-primary mb-4">
                    {plan.credits} Caption Credits
                    <span className="block text-[10px] font-normal text-text-muted mt-0.5">{plan.perCredit}</span>
                  </div>

                  <ul className="space-y-2 text-xs text-text-muted mb-6">
                    <li className="flex items-center gap-2">
                      <FiCheck className="text-primary flex-shrink-0" /> Natural Tanglish Captions
                    </li>
                    <li className="flex items-center gap-2">
                      <FiCheck className="text-primary flex-shrink-0" /> Hook, CTA & Hashtags
                    </li>
                    <li className="flex items-center gap-2">
                      <FiCheck className="text-primary flex-shrink-0" /> Caption Video Editor Access
                    </li>
                    <li className="flex items-center gap-2">
                      <FiCheck className="text-primary flex-shrink-0" /> Credits Never Expire
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={loadingPlan !== null}
                  onClick={() => handlePurchase(plan)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
                    plan.popular
                      ? 'bg-gradient-purple text-white hover:shadow-glow-purple-lg'
                      : 'bg-surface hover:bg-primary/20 border border-primary/30 text-white'
                  }`}
                >
                  {loadingPlan === plan.id ? 'Processing…' : `Get ${plan.credits} Credits`}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-text-muted">
            <FiShield className="text-primary" /> 256-bit Secure Razorpay Payment Gateway (UPI, Cards, NetBanking)
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
