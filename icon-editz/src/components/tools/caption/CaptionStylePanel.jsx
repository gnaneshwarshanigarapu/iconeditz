import React from 'react'

export const CAPTION_FONTS = [
  { id: 'Inter', name: 'Inter' },
  { id: 'Oswald', name: 'Oswald' },
  { id: 'Anton', name: 'Anton' },
  { id: 'Poppins', name: 'Poppins' },
  { id: 'Montserrat', name: 'Montserrat' },
  { id: 'Roboto', name: 'Roboto' },
  { id: 'Bebas Neue', name: 'Bebas Neue' },
  { id: 'Playfair Display', name: 'Playfair Display' },
  { id: 'Archivo Black', name: 'Archivo Black' },
]

export const CAPTION_ANIMATIONS = [
  { id: 'none', name: 'None' },
  { id: 'fade', name: 'Fade' },
  { id: 'pop', name: 'Pop' },
  { id: 'bounce', name: 'Bounce' },
  { id: 'typewriter', name: 'Typewriter' },
  { id: 'word_pop', name: 'Word Pop' },
  { id: 'karaoke', name: 'Karaoke' },
  { id: 'slide_up', name: 'Slide Up' },
  { id: 'slide_down', name: 'Slide Down' },
  { id: 'zoom', name: 'Zoom' },
  { id: 'punch', name: 'Punch' },
]

export default function CaptionStylePanel({ styleConfig, onChangeStyle }) {
  const updateStyle = (key, value) => {
    onChangeStyle({ ...styleConfig, [key]: value })
  }

  return (
    <div className="p-5 rounded-3xl border border-white/10 bg-[#120c24]/90 shadow-2xl backdrop-blur-xl space-y-5 text-xs max-h-[580px] overflow-y-auto custom-scrollbar">
      <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-white/10 pb-3">
        STYLE & EFFECT CONTROLS
      </h3>

      {/* FONT FAMILY & SIZE */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-text-muted mb-1 font-semibold">Family</label>
            <select
              value={styleConfig.fontFamily || 'Inter'}
              onChange={(e) => updateStyle('fontFamily', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3 py-2 text-white outline-none focus:border-primary/50"
            >
              {CAPTION_FONTS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-text-muted mb-1 font-semibold">Size</label>
            <select
              value={styleConfig.fontSize || 22}
              onChange={(e) => updateStyle('fontSize', parseInt(e.target.value, 10))}
              className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3 py-2 text-white outline-none focus:border-primary/50"
            >
              {[14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}px
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* FONT STYLES (BOLD / ITALIC / UPPERCASE) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateStyle('fontWeight', styleConfig.fontWeight === 'bold' ? 'normal' : 'bold')}
            className={`flex-1 py-2 rounded-xl border font-bold text-xs transition ${
              styleConfig.fontWeight === 'bold'
                ? 'border-primary bg-primary/20 text-white'
                : 'border-white/10 bg-white/5 text-text-muted hover:text-white'
            }`}
          >
            B (Bold)
          </button>
          <button
            type="button"
            onClick={() => updateStyle('fontStyle', styleConfig.fontStyle === 'italic' ? 'normal' : 'italic')}
            className={`flex-1 py-2 rounded-xl border italic text-xs transition ${
              styleConfig.fontStyle === 'italic'
                ? 'border-primary bg-primary/20 text-white'
                : 'border-white/10 bg-white/5 text-text-muted hover:text-white'
            }`}
          >
            I (Italic)
          </button>
          <button
            type="button"
            onClick={() => updateStyle('uppercase', !styleConfig.uppercase)}
            className={`flex-1 py-2 rounded-xl border font-bold text-xs transition ${
              styleConfig.uppercase
                ? 'border-primary bg-primary/20 text-white'
                : 'border-white/10 bg-white/5 text-text-muted hover:text-white'
            }`}
          >
            AA (Upper)
          </button>
        </div>
      </div>

      {/* FONT COLOR & HIGHLIGHT */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
        <div>
          <label className="block text-text-muted mb-1 font-semibold">Font Color</label>
          <div className="flex items-center gap-2 p-1.5 rounded-xl border border-white/10 bg-white/5">
            <input
              type="color"
              value={styleConfig.color || '#FFFFFF'}
              onChange={(e) => updateStyle('color', e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
            />
            <input
              type="text"
              value={styleConfig.color || '#FFFFFF'}
              onChange={(e) => updateStyle('color', e.target.value)}
              className="w-full bg-transparent font-mono text-[11px] text-white uppercase outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-text-muted font-semibold">Highlight</label>
            <input
              type="checkbox"
              checked={Boolean(styleConfig.highlightEnabled)}
              onChange={(e) => updateStyle('highlightEnabled', e.target.checked)}
              className="accent-primary cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2 p-1.5 rounded-xl border border-white/10 bg-white/5">
            <input
              type="color"
              value={styleConfig.highlightColor || '#FACA15'}
              onChange={(e) => updateStyle('highlightColor', e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
            />
            <input
              type="text"
              value={styleConfig.highlightColor || '#FACA15'}
              onChange={(e) => updateStyle('highlightColor', e.target.value)}
              className="w-full bg-transparent font-mono text-[11px] text-white uppercase outline-none"
            />
          </div>
        </div>
      </div>

      {/* BLOCK EFFECT & BACKGROUND */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-text-muted font-semibold">Block Effect</label>
            <input
              type="checkbox"
              checked={Boolean(styleConfig.blockEnabled)}
              onChange={(e) => updateStyle('blockEnabled', e.target.checked)}
              className="accent-primary cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2 p-1.5 rounded-xl border border-white/10 bg-white/5">
            <input
              type="color"
              value={styleConfig.blockColor || '#FACA15'}
              onChange={(e) => updateStyle('blockColor', e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
            />
            <input
              type="text"
              value={styleConfig.blockColor || '#FACA15'}
              onChange={(e) => updateStyle('blockColor', e.target.value)}
              className="w-full bg-transparent font-mono text-[11px] text-white uppercase outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-text-muted font-semibold">Background</label>
            <input
              type="checkbox"
              checked={Boolean(styleConfig.backgroundEnabled)}
              onChange={(e) => updateStyle('backgroundEnabled', e.target.checked)}
              className="accent-primary cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2 p-1.5 rounded-xl border border-white/10 bg-white/5">
            <input
              type="color"
              value={styleConfig.backgroundColor || '#000000'}
              onChange={(e) => updateStyle('backgroundColor', e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
            />
            <input
              type="text"
              value={styleConfig.backgroundColor || '#000000'}
              onChange={(e) => updateStyle('backgroundColor', e.target.value)}
              className="w-full bg-transparent font-mono text-[11px] text-white uppercase outline-none"
            />
          </div>
        </div>
      </div>

      {/* STROKE */}
      <div className="space-y-2 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between">
          <label className="text-text-muted font-semibold">Stroke</label>
          <input
            type="checkbox"
            checked={Boolean(styleConfig.strokeEnabled)}
            onChange={(e) => updateStyle('strokeEnabled', e.target.checked)}
            className="accent-primary cursor-pointer"
          />
        </div>
        {styleConfig.strokeEnabled && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-1.5 rounded-xl border border-white/10 bg-white/5">
              <input
                type="color"
                value={styleConfig.strokeColor || '#000000'}
                onChange={(e) => updateStyle('strokeColor', e.target.value)}
                className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
              />
              <input
                type="text"
                value={styleConfig.strokeColor || '#000000'}
                onChange={(e) => updateStyle('strokeColor', e.target.value)}
                className="w-full bg-transparent font-mono text-[11px] text-white uppercase outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-text-muted">Thickness:</span>
              <input
                type="range"
                min={1}
                max={10}
                value={styleConfig.strokeWidth || 3}
                onChange={(e) => updateStyle('strokeWidth', parseInt(e.target.value, 10))}
                className="flex-1 accent-primary cursor-pointer"
              />
              <span className="text-white font-mono text-[11px]">{styleConfig.strokeWidth || 3}px</span>
            </div>
          </div>
        )}
      </div>

      {/* SHADOW */}
      <div className="space-y-2 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between">
          <label className="text-text-muted font-semibold">Shadow</label>
          <input
            type="checkbox"
            checked={Boolean(styleConfig.shadowEnabled)}
            onChange={(e) => updateStyle('shadowEnabled', e.target.checked)}
            className="accent-primary cursor-pointer"
          />
        </div>
        {styleConfig.shadowEnabled && (
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'low', name: 'Low', blur: 5 },
              { id: 'medium', name: 'Medium', blur: 10 },
              { id: 'high', name: 'High', blur: 20 },
            ].map((sh) => (
              <button
                key={sh.id}
                type="button"
                onClick={() => updateStyle('shadowBlur', sh.blur)}
                className={`py-1.5 rounded-xl border text-[11px] font-bold transition ${
                  styleConfig.shadowBlur === sh.blur
                    ? 'border-primary bg-primary/20 text-white'
                    : 'border-white/10 bg-white/5 text-text-muted'
                }`}
              >
                {sh.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* POSITION & ANIMATION */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
        <div>
          <label className="block text-text-muted mb-1 font-semibold">Position</label>
          <select
            value={styleConfig.position || 'bottom-center'}
            onChange={(e) => updateStyle('position', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3 py-2 text-white outline-none focus:border-primary/50"
          >
            <option value="top-left">Top Left</option>
            <option value="top-center">Top Center</option>
            <option value="top-right">Top Right</option>
            <option value="center-left">Center Left</option>
            <option value="center-center">Center</option>
            <option value="center-right">Center Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
          </select>
        </div>

        <div>
          <label className="block text-text-muted mb-1 font-semibold">Animation</label>
          <select
            value={styleConfig.animation || 'word_pop'}
            onChange={(e) => updateStyle('animation', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#170e30] px-3 py-2 text-white outline-none focus:border-primary/50"
          >
            {CAPTION_ANIMATIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
