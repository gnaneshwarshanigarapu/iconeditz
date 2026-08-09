import { getToken } from '../utils/api'

const STORAGE_KEY = 'icon_editz_chat_history_v1'
const SESSION_ID_KEY = 'icon_editz_chat_session_id'

export function getSessionId() {
  let sessionId = sessionStorage.getItem(SESSION_ID_KEY)
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    sessionStorage.setItem(SESSION_ID_KEY, sessionId)
  }
  return sessionId
}

export function loadChatHistory() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveChatHistory(messages) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  } catch (err) {
    console.error('[Icon Editz AI] Failed to save chat history:', err)
  }
}

export function clearChatHistory() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch (err) {
    console.error('[Icon Editz AI] Failed to clear chat history:', err)
  }
}

export async function sendChatMessage(userMessage, currentHistory = []) {
  const sessionId = getSessionId()
  const token = await getToken().catch(() => null)

  const historyPayload = currentHistory.map((m) => ({
    sender: m.sender,
    text: m.text,
  }))

  const headers = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: userMessage,
      history: historyPayload,
      sessionId,
    }),
  })

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    throw new Error(errData.message || `Server error (${res.status})`)
  }

  const data = await res.json()
  if (!data.success) {
    throw new Error(data.message || 'Failed to receive AI response.')
  }

  return {
    text: data.response,
    recommendedProducts: data.recommendedProducts || [],
    timestamp: data.timestamp || new Date().toISOString(),
  }
}
