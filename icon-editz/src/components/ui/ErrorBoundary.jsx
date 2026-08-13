import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '', isChunkError: false }
  }

  static getDerivedStateFromError(error) {
    const isChunkError =
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Loading chunk') ||
      error?.name === 'ChunkLoadError'

    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
      isChunkError,
    }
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
    window.location.reload()
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '', isChunkError: false })
  }

  render() {
    if (this.state.hasError) {
      if (this.state.isChunkError) {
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

      return (
        <div className="p-6 rounded-2xl border border-red-500/30 bg-red-950/20 text-red-200 m-4 space-y-3">
          <h2 className="text-lg font-bold text-white">Component Error</h2>
          <p className="text-xs font-mono text-red-300">{this.state.message}</p>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-xl border border-red-500/40 bg-red-500/20 px-4 py-2 text-xs font-bold text-white hover:bg-red-500/30"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
