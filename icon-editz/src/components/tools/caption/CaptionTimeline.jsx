import React from 'react'
import { FiPlus, FiTrash2, FiCopy, FiClock, FiEdit3 } from 'react-icons/fi'

export default function CaptionTimeline({
  segments = [],
  activeSegmentId,
  onSelectSegment,
  onUpdateSegment,
  onAddSegment,
  onDeleteSegment,
}) {
  return (
    <div className="p-5 rounded-3xl border border-white/10 bg-[#120c24]/90 shadow-2xl backdrop-blur-xl space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <FiClock className="text-primary" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">CAPTION TIMELINE & SEGMENTS</h3>
        </div>
        <button
          type="button"
          onClick={onAddSegment}
          className="px-3 py-1.5 rounded-xl bg-primary/20 border border-primary/30 text-primary hover:bg-primary/30 text-xs font-bold transition flex items-center gap-1"
        >
          <FiPlus /> Add Segment
        </button>
      </div>

      {/* Timeline Visual Track */}
      <div className="relative w-full p-4 rounded-2xl border border-white/10 bg-black/50 overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-3 min-w-[650px]">
          {segments.map((seg, idx) => {
            const isSelected = activeSegmentId === seg.id
            return (
              <div
                key={seg.id}
                onClick={() => onSelectSegment(seg.id)}
                className={`relative flex-1 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/20 shadow-lg shadow-primary/20 text-white font-bold'
                    : 'border-white/10 bg-white/5 text-text-muted hover:border-white/20 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1 text-primary">
                  <span>Seg {idx + 1}</span>
                  <span>{seg.startTime || '00:00'} - {seg.endTime || '00:03'}</span>
                </div>
                <p className="truncate text-xs text-white">{seg.text || 'Empty segment text...'}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Active Segment Detail Editor */}
      {activeSegmentId && (
        <div className="p-4 rounded-2xl border border-white/10 bg-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <FiEdit3 className="text-primary" /> Edit Selected Segment
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDeleteSegment(activeSegmentId)}
                className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <FiTrash2 size={12} /> Delete
              </button>
            </div>
          </div>

          {(() => {
            const activeSeg = segments.find((s) => s.id === activeSegmentId)
            if (!activeSeg) return null

            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                <div className="md:col-span-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-text-muted mb-1 uppercase">Start Time</label>
                    <input
                      type="text"
                      value={activeSeg.startTime || '00:00.00'}
                      onChange={(e) => onUpdateSegment(activeSeg.id, { startTime: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white font-mono outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-text-muted mb-1 uppercase">End Time</label>
                    <input
                      type="text"
                      value={activeSeg.endTime || '00:03.00'}
                      onChange={(e) => onUpdateSegment(activeSeg.id, { endTime: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white font-mono outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-9">
                  <label className="block text-[10px] font-semibold text-text-muted mb-1 uppercase">Segment Text</label>
                  <input
                    type="text"
                    value={activeSeg.text || ''}
                    onChange={(e) => onUpdateSegment(activeSeg.id, { text: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-white outline-none focus:border-primary/50"
                  />
                </div>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
}
