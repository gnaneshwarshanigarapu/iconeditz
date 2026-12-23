import React, { useState, useRef, useEffect } from 'react'
import {
  FiSend,
  FiX,
  FiTrash2,
  FiRefreshCw,
  FiAlertCircle,
  FiStar,
  FiMessageSquare,
  FiLifeBuoy,
} from 'react-icons/fi'
import ChatMessage from './ChatMessage'
import QuickActions from './QuickActions'

export default function ChatWindow({
  isOpen,
  onClose,
  messages = [],
  onSendMessage,
  onClearHistory,
  isLoading = false,
  error = null,
  onRetry,
}) {
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Auto scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [isOpen, messages, isLoading])

  if (!isOpen) return null

  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (!inputText.trim() || isLoading) return
    const text = inputText.trim()
    setInputText('')
    onSendMessage(text)
  }

  const handleQuickAction = (query) => {
    if (isLoading) return
    onSendMessage(query)
  }

  return (
    <div
      className="fixed z-50 flex flex-col overflow-hidden bg-[#080E0C] text-[#FFFFFF] shadow-2xl backdrop-blur-xl border border-[#27312D]
                 inset-0 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[620px] sm:w-[420px] sm:rounded-3xl animate-fade-in"
    >
      {/* 1. Header */}
      <div className="flex items-center justify-between border-b border-[#27312D] bg-gradient-to-r from-[#111A16] via-[#0D1511] to-[#111A16] px-4 py-3.5 shadow-md">
        <div className="flex items-center gap-3">
          {/* Logo Badge */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B45F7] to-[#6E2EE0] text-[#FFFFFF] shadow-glow-purple border border-[#A879FF]/40">
            <FiStar className="h-5 w-5 animate-pulse" />
            {/* Online Status Dot */}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-[#080E0C]"></span>
            </span>
          </div>

          <div>
            <h3 className="font-extrabold text-base tracking-wide text-[#FFFFFF] flex items-center gap-1.5">
              <span>Icon Editz AI</span>
              <span className="rounded-md bg-[#8B45F7]/20 border border-[#8B45F7]/35 px-1.5 py-0.5 text-[10px] font-semibold text-[#C4A5FF]">
                PRO
              </span>
            </h3>
            <p className="text-xs text-emerald-400 font-medium flex items-center gap-1">
              <span>●</span>
              <span>Online • Instant Assistant</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onClearHistory}
            title="Clear Chat History"
            className="rounded-xl p-2 text-text-muted transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Close Assistant"
            className="rounded-xl p-2 text-text-muted transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 2. Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 custom-scrollbar bg-radial-dark">
        {/* Welcome Greeting if Chat is Empty */}
        {messages.length === 0 && (
          <div className="my-6 rounded-2xl border border-[#27312D] bg-gradient-to-b from-[#111A16] to-transparent p-5 text-center shadow-lg">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B45F7] to-[#6E2EE0] text-[#FFFFFF] shadow-glow-purple">
              <FiMessageSquare className="h-6 w-6" />
            </div>
            <h4 className="text-base font-bold text-[#FFFFFF]">Hi 👋 Welcome to Icon Editz!</h4>
            <p className="mt-1.5 text-xs text-[#B3BDB8] leading-relaxed">
              I can help you explore editing packs, find presets, verify order downloads, and answer technical support questions.
            </p>
            <div className="mt-4 pt-3 border-t border-[#27312D] text-left">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#A879FF] mb-2">
                Quick Shortcuts:
              </p>
              <QuickActions onSelectAction={handleQuickAction} disabled={isLoading} />
            </div>
          </div>
        )}

        {/* Render Conversation Messages */}
        {messages.map((msg, idx) => (
          <ChatMessage key={idx} message={msg} />
        ))}

        {/* Typing Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-2.5 my-3 text-violet-300">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-900/50 border border-violet-500/30 text-violet-200">
              <FiStar className="h-4 w-4 animate-spin" />
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl bg-[#111A16] px-4 py-2.5 border border-[#27312D] shadow-md">
              <span className="text-xs font-semibold text-[#C4A5FF]">Thinking</span>
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce"></span>
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:0.2s]"></span>
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:0.4s]"></span>
              </span>
            </div>
          </div>
        )}

        {/* Error Notice */}
        {error && (
          <div className="my-3 flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-xs text-red-200 shadow-md">
            <div className="flex items-center gap-2">
              <FiAlertCircle className="h-4 w-4 flex-shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 rounded-lg bg-red-800/60 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 transition-colors"
              >
                <FiRefreshCw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Quick Action Chips (when messages exist) */}
      {messages.length > 0 && (
        <div className="border-t border-[#27312D] bg-[#0D1511]/85 px-2">
          <QuickActions onSelectAction={handleQuickAction} disabled={isLoading} />
        </div>
      )}

      {/* 4. Input Form Footer */}
      <div className="border-t border-[#27312D] bg-[#0D1511] p-3">
        <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            maxLength={1000}
            placeholder="Ask about presets, order downloads, pricing..."
            disabled={isLoading}
            className="flex-1 rounded-xl border border-[#27312D] bg-[#080E0C]/80 px-3.5 py-2.5 text-xs sm:text-sm text-[#FFFFFF] placeholder-[#73807A] outline-none transition-all focus:border-[#8B45F7] focus:ring-2 focus:ring-[#8B45F7]/20 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary-light text-white shadow-lg shadow-primary/30 transition-all hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
          >
            <FiSend className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-2 flex items-center justify-between text-[10px] text-text-muted opacity-60 px-1">
          <span>Icon Editz AI Assistant</span>
          <span className="flex items-center gap-1">
            <FiLifeBuoy className="h-3 w-3" />
            <span>Support Verified</span>
          </span>
        </div>
      </div>
    </div>
  )
}
