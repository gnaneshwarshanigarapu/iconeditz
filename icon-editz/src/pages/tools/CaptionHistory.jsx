// src/pages/tools/CaptionHistory.jsx
import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FiClock, FiCopy, FiTrash2, FiEdit3, FiChevronLeft, FiChevronRight, 
  FiEye, FiCheck, FiArrowLeft, FiFilm, FiCalendar
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'

export default function CaptionHistory() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedItem, setSelectedItem] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const fetchHistory = async (p = 1) => {
    setLoading(true)
    try {
      const token = (await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token
      if (!token) {
        setLoading(false)
        return
      }

      const res = await fetch(`/api/captions?action=history&page=${p}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setHistory(data.data || [])
        setTotalPages(data.pagination?.totalPages || 1)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) fetchHistory(page)
  }, [user, page])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this caption record?')) return

    try {
      const token = (await (await import('../../utils/supabase')).getSession())?.data?.session?.access_token
      const res = await fetch(`/api/captions?action=delete&id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        showToast('Caption deleted successfully')
        if (selectedItem?.id === id) setSelectedItem(null)
        fetchHistory(page)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text)
    showToast(`${label} copied!`)
  }

  return (
    <div className="min-h-screen bg-background text-text pt-24 pb-16 px-4 sm:px-6 lg:px-12">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 rounded-2xl bg-gradient-purple px-5 py-3 text-sm font-semibold text-white shadow-glow-purple flex items-center gap-2"
          >
            <FiCheck size={18} /> {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/tools/tanglish-caption"
              className="p-3 rounded-2xl border border-white/10 bg-surface/80 text-white hover:bg-white/10 transition"
            >
              <FiArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
                <FiClock className="text-primary" /> Caption History
              </h1>
              <p className="text-xs text-text-muted">Review, copy, or edit your previously generated captions</p>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="p-12 text-center text-text-muted text-sm rounded-3xl border border-white/10 bg-surface/50">
            Loading your caption history…
          </div>
        ) : history.length === 0 ? (
          <div className="p-12 text-center space-y-4 rounded-3xl border border-white/10 bg-surface/50">
            <FiFilm size={48} className="mx-auto text-primary/40" />
            <h3 className="text-lg font-bold text-white">No Caption History Found</h3>
            <p className="text-xs text-text-muted max-w-sm mx-auto">
              You haven&apos;t generated any captions yet. Start creating natural Tanglish captions for your Reels now!
            </p>
            <Link
              to="/tools/tanglish-caption"
              className="inline-block px-5 py-2.5 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple hover:shadow-glow-purple-lg transition"
            >
              Create Caption Now
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl border border-primary/20 bg-surface/80 hover:border-primary/40 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-text-muted">
                      <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-semibold">
                        {item.platform || 'Reels'}
                      </span>
                      <span>•</span>
                      <span>{item.style || 'Mass'}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <FiCalendar /> {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-white truncate">
                      {item.main_caption || item.hook}
                    </p>

                    <p className="text-xs text-text-muted truncate">
                      Video: {item.video_name || 'Uploaded Reel'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="px-3 py-2 rounded-xl bg-background border border-white/10 text-xs font-semibold text-white hover:bg-white/5 transition flex items-center gap-1.5"
                    >
                      <FiEye /> View
                    </button>
                    <button
                      onClick={() => copyText(item.main_caption, 'Caption')}
                      className="px-3 py-2 rounded-xl bg-background border border-white/10 text-xs font-semibold text-white hover:bg-white/5 transition flex items-center gap-1.5"
                    >
                      <FiCopy /> Copy
                    </button>
                    <button
                      onClick={() => navigate(`/tools/tanglish-caption/editor/${item.id}`)}
                      className="px-3 py-2 rounded-xl bg-primary/20 border border-primary/30 text-xs font-semibold text-white hover:bg-primary/30 transition flex items-center gap-1.5"
                    >
                      <FiEdit3 /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition"
                      title="Delete History"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-white disabled:opacity-40 flex items-center gap-1"
                >
                  <FiChevronLeft /> Previous
                </button>
                <span className="text-xs text-text-muted">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-white disabled:opacity-40 flex items-center gap-1"
                >
                  Next <FiChevronRight />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-3xl border border-primary/20 bg-surface/95 p-6 sm:p-8 shadow-glow-purple-lg backdrop-blur-xl my-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Caption Details</h3>
                  <p className="text-xs text-text-muted">
                    {selectedItem.platform} • {selectedItem.style} Style
                  </p>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-2 rounded-full text-text-muted hover:text-white hover:bg-white/10 transition"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <p className="font-bold text-primary mb-1">Hook</p>
                  <p className="p-3 rounded-xl bg-background border border-white/10 text-white">
                    {selectedItem.hook}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-primary mb-1">Main Caption</p>
                  <p className="p-3 rounded-xl bg-background border border-white/10 text-white whitespace-pre-wrap">
                    {selectedItem.main_caption}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-primary mb-1">CTA</p>
                  <p className="p-3 rounded-xl bg-background border border-white/10 text-white">
                    {selectedItem.cta}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-primary mb-1">Hashtags</p>
                  <p className="p-3 rounded-xl bg-background border border-white/10 text-primary-light">
                    {Array.isArray(selectedItem.hashtags)
                      ? selectedItem.hashtags.join(' ')
                      : selectedItem.hashtags}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <button
                  onClick={() => copyText(selectedItem.main_caption, 'Caption')}
                  className="px-4 py-2 rounded-xl bg-gradient-purple text-xs font-bold text-white shadow-glow-purple"
                >
                  Copy Caption
                </button>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
