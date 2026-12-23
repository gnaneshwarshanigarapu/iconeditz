import React from 'react'
import { Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  const image = product.image || product.thumbnail_path || product.thumbnail || '/assets/images/og-icon-editz.png'
  const salePrice = product.discountPrice ?? product.discount_price
  const price = Number(product.price || 0)
  const currentPrice = salePrice ?? price
  const isFree = Number(currentPrice) === 0
  const isSale = salePrice != null && Number(salePrice) < price
  const badge = product.badge || (isFree ? 'FREE!' : isSale ? 'SALE!' : product.is_new ? 'NEW!' : 'SALE!')
  const productPath = `/store/${product.slug || product.id}`

  const share = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    const url = `${window.location.origin}${productPath}`
    if (navigator.share) await navigator.share({ title: product.title, url })
    else await navigator.clipboard?.writeText(url)
  }

  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#303030] bg-[#171717] shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#C5F542]/50 hover:shadow-2xl">
      <Link to={productPath} className="absolute inset-0 z-0" aria-label={`View ${product.title}`} />

      {/* Square Thumbnail Image ratio 1:1 */}
      <div className="relative z-10 aspect-square w-full overflow-hidden bg-[#0A0A0A]">
        <img
          src={image}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.src = '/assets/images/og-icon-editz.png'
          }}
          loading="lazy"
          decoding="async"
        />

        {/* Top Left SALE! Badge */}
        {badge && (
          <span className="absolute left-2 top-2 rounded-md bg-[#C5F542] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#0A0A0A] shadow-md sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
            {badge}
          </span>
        )}

        {/* Top Right Share Circular Button */}
        <div className="absolute right-2 top-2 sm:right-3 sm:top-3">
          <button
            type="button"
            onClick={share}
            className="grid h-7 w-7 place-items-center rounded-full border border-[#303030] bg-[#0A0A0A]/80 text-[#FFFFFF] backdrop-blur transition hover:bg-[#C5F542] hover:text-[#0A0A0A] sm:h-9 sm:w-9"
            aria-label="Share product"
          >
            <Share2 className="h-3 w-3 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>

      {/* Content Section optimized for 2-column mobile & multi-column desktop */}
      <div className="relative z-10 flex flex-1 flex-col p-3 sm:p-5">
        {/* Category Pill */}
        <span className="w-fit rounded-full border border-[#C5F542]/30 bg-[#252F13] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#C5F542] sm:px-2.5 sm:text-[10px]">
          {product.category || 'Asset'}
        </span>

        {/* Product Title */}
        <h3 className="mt-2 line-clamp-1 text-xs font-bold leading-snug text-[#FFFFFF] sm:mt-2.5 sm:line-clamp-2 sm:text-base">
          {product.title}
        </h3>

        {/* Subtitle Description */}
        <p className="mt-1 line-clamp-1 text-[10px] leading-relaxed text-[#B9B9B9] sm:mt-1.5 sm:line-clamp-2 sm:text-xs">
          {product.description || 'Premium creative asset for editors and content creators.'}
        </p>

        {/* Price Row */}
        <div className="mt-3 flex items-baseline gap-1.5 sm:mt-4 sm:gap-2">
          {isSale && (
            <span className="text-[10px] text-[#858585] line-through sm:text-xs">
              Rs {price.toFixed(0)}
            </span>
          )}
          <span className="text-sm font-extrabold text-[#C5F542] sm:text-xl">
            {isFree ? 'Free' : `Rs ${Number(currentPrice).toFixed(0)}`}
          </span>
        </div>

        {/* Full-width Pill Buy Now Button */}
        <div className="mt-3 pt-0.5 sm:mt-4 sm:pt-1">
          <Link
            to={productPath}
            className="flex w-full items-center justify-center rounded-full bg-[#C5F542] hover:bg-[#E1FF85] py-1.5 text-[11px] font-bold text-[#0A0A0A] shadow-sm transition-all duration-300 sm:py-2.5 sm:text-sm"
          >
            Buy Now
          </Link>
        </div>
      </div>
    </article>
  )
}
