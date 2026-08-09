import React from 'react'
import { QUICK_ACTION_PROMPTS } from '../../data/knowledge/knowledgeBase'

export default function QuickActions({ onSelectAction, disabled = false }) {
  return (
    <div className="flex flex-wrap gap-1.5 py-2 px-1">
      {QUICK_ACTION_PROMPTS.map((action, idx) => (
        <button
          key={idx}
          type="button"
          disabled={disabled}
          onClick={() => onSelectAction(action.query)}
          className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-950/20 px-3 py-1.5 text-xs font-medium text-violet-200 transition-all hover:border-violet-400 hover:bg-violet-900/40 hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-50"
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}
