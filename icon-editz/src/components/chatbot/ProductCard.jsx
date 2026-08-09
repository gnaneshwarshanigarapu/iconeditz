import React from 'react'
import { Link } from 'react-router-dom'
import { FiExternalLink, FiShoppingBag, FiTag } from 'react-icons/fi'

export default function ProductCard({ product, onProductClick }) {
  if (!product) return null

  const hasDiscount = product.discountPrice && product.discountPrice < product.price

  return (
    <div className="group relative flex flex-col sm:flex-row items-stretch gap-3.5 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#161024] to-[#0d0917] p-3 text-white shadow-lg transition-all duration-300 hover:border-violet-500/50 hover:shadow-violet-950/40">
      {/* Thumbnail Image */}
      <div className="relative h-32 sm:h-auto sm:w-28 flex-shrink-0 overflow-hidden rounded-xl bg-black/40 border border-white/5">
        <img
          src={product.thumbnail || '/assets/images/og-icon-editz.png'}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src = '/assets/images/og-icon-editz.png'
          }}
        />
        {hasDiscount && (
          <span className="absolute top-2 left-2 rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
            SALE
          </span>
        )}
      </div>

      {/* Content Details */}
      <div className="flex flex-1 flex-col justify-between space-y-1.5 min-w-0">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-400">
            <FiTag className="h-3 w-3" />
            <span>{product.category || 'Preset Pack'}</span>
          </div>

          <h4 className="font-bold text-sm text-white line-clamp-1 group-hover:text-violet-300 transition-colors">
            {product.title}
          </h4>

          <p className="text-xs text-text-muted line-clamp-2 mt-0.5">
            {product.description}
          </p>
        </div>

        {/* Pricing & CTA Button */}
        <div className="flex items-center justify-between pt-1 border-t border-white/5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-extrabold text-white">
              ₹{product.discountPrice ?? product.price}
            </span>
            {hasDiscount && (
              <span className="text-xs text-text-muted line-through opacity-70">
                ₹{product.price}
              </span>
            )}
          </div>

          <Link
            to={product.url || `/store/products/${product.slug || product.id}`}
            onClick={() => onProductClick && onProductClick(product)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-primary-light px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-primary/20 transition-all hover:brightness-110 active:scale-95"
          >
            <span>View Product</span>
            <FiExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}
