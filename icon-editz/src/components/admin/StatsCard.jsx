import React from 'react'

export default function StatsCard({
  title,
  value,
  change,
  changeType = 'positive',
  icon: Icon,
  subtitle,
}) {
  const isPositive = changeType === 'positive'

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#242D28] bg-[#101613] p-5 shadow-sm transition-all duration-200 hover:border-[#8B4DFF]/40">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-[#A6ADA8] uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#242D28] bg-[#151C18] text-[#8B4DFF]">
            <Icon className="text-base" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-black text-[#F5F5F7] tracking-tight sm:text-3xl">{value}</span>
        {change && (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isPositive ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30' : 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
            }`}
          >
            {isPositive ? '↑' : '↓'} {change}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-2 text-xs text-[#707873]">{subtitle}</p>}
    </div>
  )
}
