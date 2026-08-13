import React from 'react'
import { FiAlertTriangle, FiX } from 'react-icons/fi'

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null

  const isDanger = type === 'danger'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#242D28] bg-[#101613] p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                isDanger ? 'border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]' : 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
              }`}
            >
              <FiAlertTriangle className="text-xl" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#F5F5F7]">{title}</h3>
              <p className="text-xs text-[#707873] mt-0.5">{message}</p>
            </div>
          </div>
          <button onClick={onCancel} className="text-[#707873] hover:text-[#F5F5F7]">
            <FiX />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-xl border border-[#242D28] bg-[#151C18] px-4 py-2 text-xs font-semibold text-[#A6ADA8] hover:text-[#F5F5F7]"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-bold text-white transition-all ${
              isDanger
                ? 'bg-[#EF4444] hover:bg-[#EF4444]/90'
                : 'bg-[#8B4DFF] hover:bg-[#A66BFF]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
