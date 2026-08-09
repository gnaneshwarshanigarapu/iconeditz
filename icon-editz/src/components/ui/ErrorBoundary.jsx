import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'An unexpected rendering error occurred.' }
  }

  componentDidCatch(error, errorInfo) {
    console.error('UI error:', error, errorInfo)
    const isChunkError =
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Loading chunk') ||
      error?.name === 'ChunkLoadError'

    if (isChunkError && !sessionStorage.getItem('chunk_reload_retry')) {
      sessionStorage.setItem('chunk_reload_retry', 'true')
      window.location.reload()
    }
  }

  handleReload = () => {
    sessionStorage.removeItem('chunk_reload_retry')
    sessionStorage.removeItem('retry_lazy_refresh')
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#05020a] px-4">
          <div className="max-w-xl rounded-[2rem] border border-violet-500/20 bg-white/5 p-8 text-center backdrop-blur-xl shadow-2xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-purple-400">System Update Detected</p>
            <h1 className="text-2xl font-bold text-white">App Updated To Latest Version</h1>
            <p className="text-sm leading-relaxed text-text-muted">
              We just deployed a new update. Click below to refresh your browser session with the latest release.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-900/50 hover:scale-105 transition-all"
            >
              Reload Latest App
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
