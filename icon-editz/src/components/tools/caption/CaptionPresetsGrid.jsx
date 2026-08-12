import React from 'react'

export const CAPTION_PRESETS = [
  {
    id: 'icon_bold',
    name: 'Icon Bold',
    config: {
      fontFamily: 'Oswald',
      fontSize: 24,
      fontWeight: 'bold',
      uppercase: true,
      color: '#FFFFFF',
      highlightEnabled: true,
      highlightColor: '#FACA15',
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 3,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.8)',
      shadowBlur: 10,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'word_pop',
    },
  },
  {
    id: 'icon_pop',
    name: 'Icon Pop',
    config: {
      fontFamily: 'Inter',
      fontSize: 22,
      fontWeight: 'extrabold',
      uppercase: false,
      color: '#FFFFFF',
      highlightEnabled: true,
      highlightColor: '#9D5CFF',
      blockEnabled: true,
      blockColor: '#9D5CFF',
      blockOpacity: 0.9,
      strokeEnabled: false,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.5)',
      shadowBlur: 8,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'pop',
    },
  },
  {
    id: 'icon_punch',
    name: 'Icon Punch',
    config: {
      fontFamily: 'Anton',
      fontSize: 26,
      fontWeight: 'bold',
      uppercase: true,
      color: '#FACA15',
      highlightEnabled: true,
      highlightColor: '#000000',
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 4,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.9)',
      shadowBlur: 12,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'bounce',
    },
  },
  {
    id: 'icon_viral',
    name: 'Icon Viral',
    config: {
      fontFamily: 'Poppins',
      fontSize: 20,
      fontWeight: 'bold',
      uppercase: true,
      color: '#FFFFFF',
      highlightEnabled: true,
      highlightColor: '#EC4899',
      backgroundEnabled: true,
      backgroundColor: '#000000',
      backgroundOpacity: 0.75,
      strokeEnabled: false,
      shadowEnabled: false,
      position: 'bottom-center',
      animation: 'typewriter',
    },
  },
  {
    id: 'icon_mass',
    name: 'Icon Mass',
    config: {
      fontFamily: 'Bebas Neue',
      fontSize: 28,
      fontWeight: 'bold',
      uppercase: true,
      color: '#FACA15',
      highlightEnabled: true,
      highlightColor: '#EF4444',
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 4,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.9)',
      shadowBlur: 15,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'word_pop',
    },
  },
  {
    id: 'icon_clean',
    name: 'Icon Clean',
    config: {
      fontFamily: 'Montserrat',
      fontSize: 20,
      fontWeight: 'semibold',
      uppercase: false,
      color: '#FFFFFF',
      highlightEnabled: false,
      backgroundEnabled: true,
      backgroundColor: '#120C24',
      backgroundOpacity: 0.85,
      strokeEnabled: false,
      shadowEnabled: false,
      position: 'bottom-center',
      animation: 'fade',
    },
  },
  {
    id: 'icon_minimal',
    name: 'Icon Minimal',
    config: {
      fontFamily: 'Inter',
      fontSize: 18,
      fontWeight: 'medium',
      uppercase: false,
      color: '#FFFFFF',
      highlightEnabled: false,
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 2,
      shadowEnabled: false,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'fade_up',
    },
  },
  {
    id: 'icon_highlight',
    name: 'Icon Highlight',
    config: {
      fontFamily: 'Archivo Black',
      fontSize: 22,
      fontWeight: 'bold',
      uppercase: true,
      color: '#000000',
      highlightEnabled: true,
      highlightColor: '#FACA15',
      blockEnabled: true,
      blockColor: '#FACA15',
      blockOpacity: 1,
      strokeEnabled: false,
      shadowEnabled: false,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'highlight',
    },
  },
  {
    id: 'icon_cinematic',
    name: 'Icon Cinematic',
    config: {
      fontFamily: 'Playfair Display',
      fontSize: 22,
      fontWeight: 'bold',
      uppercase: false,
      color: '#F3F4F6',
      highlightEnabled: false,
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 2,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.8)',
      shadowBlur: 10,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'fade',
    },
  },
  {
    id: 'icon_shorts',
    name: 'Icon Shorts',
    config: {
      fontFamily: 'Poppins',
      fontSize: 22,
      fontWeight: 'extrabold',
      uppercase: true,
      color: '#FFFFFF',
      highlightEnabled: true,
      highlightColor: '#10B981',
      strokeEnabled: true,
      strokeColor: '#000000',
      strokeWidth: 3,
      shadowEnabled: true,
      shadowColor: 'rgba(0,0,0,0.7)',
      shadowBlur: 8,
      backgroundEnabled: false,
      position: 'bottom-center',
      animation: 'pop',
    },
  },
]

export default function CaptionPresetsGrid({ activePresetId, onSelectPreset }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">CAPTION PRESETS</h3>
        <span className="text-[10px] text-text-muted">Click to apply style</span>
      </div>

      <div className="grid grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-1 custom-scrollbar">
        {CAPTION_PRESETS.map((preset) => {
          const isSelected = activePresetId === preset.id
          const cfg = preset.config

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group relative flex flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-200 aspect-[4/3] ${
                isSelected
                  ? 'border-primary bg-primary/20 shadow-lg shadow-primary/20 ring-1 ring-primary'
                  : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.08]'
              }`}
            >
              {/* Live Miniature Preview Box */}
              <div className="flex-1 flex items-center justify-center text-center p-2 rounded-xl bg-black/50 overflow-hidden w-full">
                <span
                  style={{
                    fontFamily: cfg.fontFamily,
                    fontSize: '11px',
                    fontWeight: cfg.fontWeight,
                    textTransform: cfg.uppercase ? 'uppercase' : 'none',
                    color: cfg.color,
                    WebkitTextStroke: cfg.strokeEnabled ? `${cfg.strokeWidth ? cfg.strokeWidth / 2 : 1}px ${cfg.strokeColor}` : 'none',
                    textShadow: cfg.shadowEnabled ? `0 2px 6px ${cfg.shadowColor}` : 'none',
                    backgroundColor: cfg.blockEnabled ? cfg.blockColor : cfg.backgroundEnabled ? cfg.backgroundColor : 'transparent',
                    padding: cfg.blockEnabled || cfg.backgroundEnabled ? '2px 6px' : '0',
                    borderRadius: '4px',
                  }}
                  className="leading-tight truncate max-w-full"
                >
                  <span style={{ color: cfg.highlightEnabled ? cfg.highlightColor : cfg.color }}>ONE SMALL</span> STEP FOR MAN
                </span>
              </div>

              {/* Preset Label */}
              <div className="mt-2 flex items-center justify-between w-full">
                <span className="text-[11px] font-bold text-white group-hover:text-primary transition-colors">
                  {preset.name}
                </span>
                {isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
