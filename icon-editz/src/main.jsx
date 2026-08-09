import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import App from './App.jsx'
import { queryClient } from './lib/queryClient.js'
import { initPerformanceMonitoring } from './utils/performance.js'

// Handle dynamic module loading failures after new deployments
window.addEventListener('error', (event) => {
  const isModuleError =
    event.message?.includes('Failed to load module script') ||
    event.message?.includes('Strict MIME type checking') ||
    event.message?.includes('Failed to fetch dynamically imported module')

  if (isModuleError && !sessionStorage.getItem('module_load_retry')) {
    sessionStorage.setItem('module_load_retry', 'true')
    window.location.reload()
  }
})

// Initialize Web Vitals performance observer
initPerformanceMonitoring()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </React.StrictMode>,
)
