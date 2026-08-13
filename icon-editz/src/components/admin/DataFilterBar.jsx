import React from 'react'
import { FiSearch, FiDownload, FiFilter, FiPlus } from 'react-icons/fi'

export default function DataFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  categories = [],
  selectedCategory,
  onCategoryChange,
  statusOptions = [],
  selectedStatus,
  onStatusChange,
  onExportCSV,
  onExportExcel,
  onExportPDF,
  actionButtonText,
  onActionClick,
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[#292033] bg-[#110D18] p-4 shadow-sm md:flex-row md:items-center md:justify-between">
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777080]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-xl border border-[#292033] bg-[#110D18] pl-10 pr-4 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#777080] outline-none focus:border-[#8B4DFF] transition-all"
        />
      </div>

      {/* Filters & Export Options */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category Dropdown */}
        {categories.length > 0 && (
          <select
            value={selectedCategory || ''}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded-xl border border-[#292033] bg-[#110D18] px-3 py-2.5 text-xs font-medium text-[#FFFFFF] outline-none focus:border-[#8B4DFF] transition-all cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id || cat} value={cat.name || cat}>
                {cat.name || cat}
              </option>
            ))}
          </select>
        )}

        {/* Status Dropdown */}
        {statusOptions.length > 0 && (
          <select
            value={selectedStatus || ''}
            onChange={(e) => onStatusChange(e.target.value)}
            className="rounded-xl border border-[#292033] bg-[#110D18] px-3 py-2.5 text-xs font-medium text-[#FFFFFF] outline-none focus:border-[#8B4DFF] transition-all cursor-pointer"
          >
            <option value="">All Statuses</option>
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st.toUpperCase()}
              </option>
            ))}
          </select>
        )}

        {/* Export Buttons */}
        {onExportCSV && (
          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#292033] bg-[#171021] px-3 py-2 text-xs font-semibold text-[#B8B2C2] hover:text-[#FFFFFF] hover:border-[#8B4DFF]/40 transition-all"
            title="Export CSV"
          >
            <FiDownload /> CSV
          </button>
        )}

        {onExportExcel && (
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 px-3 py-2 text-xs font-semibold text-[#22C55E] hover:bg-[#22C55E]/20 transition-all"
            title="Export Excel"
          >
            <FiDownload /> Excel
          </button>
        )}

        {onExportPDF && (
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/20 transition-all"
            title="Export PDF"
          >
            <FiDownload /> PDF
          </button>
        )}

        {/* Action Button */}
        {actionButtonText && onActionClick && (
          <button
            type="button"
            onClick={onActionClick}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B4DFF] hover:bg-[#A66BFF] px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all"
          >
            <FiPlus className="text-base" />
            <span>{actionButtonText}</span>
          </button>
        )}
      </div>
    </div>
  )
}
