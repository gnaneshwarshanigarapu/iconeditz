import React, { useState, useEffect } from 'react'
import { FiMessageSquare, FiX, FiStar } from 'react-icons/fi'
import ChatWindow from './ChatWindow'
import {
  loadChatHistory,
  saveChatHistory,
  clearChatHistory,
  sendChatMessage,
} from '../../services/chatbotService'

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastUserMessage, setLastUserMessage] = useState('')
  const [hasUnread, setHasUnread] = useState(true)

  // Load conversation from sessionStorage on mount
  useEffect(() => {
    const history = loadChatHistory()
    setMessages(history)
  }, [])

  // Save conversation whenever messages update
  useEffect(() => {
    if (messages.length > 0) {
      saveChatHistory(messages)
    }
  }, [messages])

  const handleToggleOpen = () => {
    setIsOpen((prev) => !prev)
    setHasUnread(false)
  }

  const handleSendMessage = async (text) => {
    if (!text || isLoading) return

    setError(null)
    setLastUserMessage(text)

    const userMsg = {
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    }

    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setIsLoading(true)

    try {
      const response = await sendChatMessage(text, updatedMessages)
      const aiMsg = {
        sender: 'ai',
        text: response.text,
        recommendedProducts: response.recommendedProducts,
        timestamp: response.timestamp,
      }
      setMessages((prev) => [...prev, aiMsg])
    } catch (err) {
      console.error('[Icon Editz AI] Send message error:', err)
      setError(err.message || "Failed to reach AI service. Please click 'Retry' or try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetry = () => {
    if (lastUserMessage) {
      handleSendMessage(lastUserMessage)
    }
  }

  const handleClear = () => {
    clearChatHistory()
    setMessages([])
    setError(null)
  }

  return (
    <>
      {/* Chat Window Dialog */}
      <ChatWindow
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        onSendMessage={handleSendMessage}
        onClearHistory={handleClear}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
      />

      {/* Floating Toggle Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={handleToggleOpen}
          aria-label="Open Icon Editz AI Customer Support"
          className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-primary to-primary-light text-white shadow-2xl shadow-primary/50 transition-all duration-300 hover:scale-105 hover:shadow-glow-purple active:scale-95 border border-white/20"
        >
          {/* Subtle Outer Glow Animation */}
          <span className="absolute inset-0 rounded-2xl bg-primary/40 animate-pulse-glow pointer-events-none"></span>

          {/* Unread Ping Badge */}
          {hasUnread && !isOpen && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-violet-500 border-2 border-black"></span>
            </span>
          )}

          {isOpen ? (
            <FiX className="h-6 w-6 text-white transition-transform duration-300 rotate-90" />
          ) : (
            <div className="relative flex items-center justify-center">
              <FiMessageSquare className="h-6 w-6 text-white transition-transform duration-300 group-hover:scale-110" />
              <FiStar className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-yellow-300 animate-bounce" />
            </div>
          )}
        </button>
      </div>
    </>
  )
}
