import React from 'react'
import { FiCpu, FiUser } from 'react-icons/fi'
import ProductCard from './ProductCard'

// Helper to format text with Markdown bold, bullet lists, and clickable links safely
function renderFormattedMessage(text) {
  if (!text) return null

  // Split into lines
  const lines = text.split('\n')

  return (
    <div className="space-y-1.5 leading-relaxed text-sm">
      {lines.map((line, lIdx) => {
        if (!line.trim()) return <div key={lIdx} className="h-1" />

        // Check if line is bullet list item
        const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-')
        const content = isBullet ? line.trim().replace(/^[•\-]\s*/, '') : line

        // Render Markdown-like links [title](url) and bold **text**
        const tokens = []
        let lastIdx = 0
        const regex = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g
        let match

        while ((match = regex.exec(content)) !== null) {
          if (match.index > lastIdx) {
            tokens.push(content.substring(lastIdx, match.index))
          }

          if (match[1] && match[2]) {
            // Link match
            const linkText = match[1]
            const linkUrl = match[2]
            const isExternal = linkUrl.startsWith('http')
            tokens.push(
              <a
                key={match.index}
                href={linkUrl}
                target={isExternal ? '_blank' : '_self'}
                rel={isExternal ? 'noopener noreferrer' : ''}
                className="text-violet-400 font-semibold underline decoration-violet-500/50 hover:text-violet-300 transition-colors"
              >
                {linkText}
              </a>
            )
          } else if (match[3]) {
            // Bold match
            tokens.push(
              <strong key={match.index} className="font-bold text-white">
                {match[3]}
              </strong>
            )
          }
          lastIdx = regex.lastIndex
        }

        if (lastIdx < content.length) {
          tokens.push(content.substring(lastIdx))
        }

        return (
          <div key={lIdx} className={isBullet ? 'flex items-start gap-2 pl-2' : ''}>
            {isBullet && <span className="text-violet-400 font-bold">•</span>}
            <div className="flex-1">{tokens.length > 0 ? tokens : content}</div>
          </div>
        )
      })}
    </div>
  )
}

export default function ChatMessage({ message, onProductClick }) {
  const isUser = message.sender === 'user'

  return (
    <div
      className={`flex items-end gap-2.5 my-2.5 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {/* Bot Avatar */}
      {!isUser && (
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-800 text-white shadow-md shadow-violet-900/40 border border-violet-400/30">
          <FiCpu className="h-4 w-4" />
        </div>
      )}

      {/* Message Bubble Container */}
      <div
        className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3.5 shadow-md ${
          isUser
            ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-br-none border border-violet-400/30'
            : 'bg-[#140f24] text-text rounded-bl-none border border-white/10 shadow-violet-950/20'
        }`}
      >
        {/* Render Text */}
        {renderFormattedMessage(message.text)}

        {/* Render Recommended Products */}
        {!isUser && message.recommendedProducts && message.recommendedProducts.length > 0 && (
          <div className="mt-3.5 space-y-2.5 border-t border-white/10 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
              Recommended Products:
            </p>
            {message.recommendedProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onProductClick={onProductClick}
              />
            ))}
          </div>
        )}

        {/* Timestamp */}
        {message.timestamp && (
          <div
            className={`mt-1.5 text-[10px] font-medium opacity-60 ${
              isUser ? 'text-right text-violet-200' : 'text-left text-text-muted'
            }`}
          >
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 text-white border border-white/15">
          <FiUser className="h-4 w-4" />
        </div>
      )}
    </div>
  )
}
