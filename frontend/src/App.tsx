import { AppRouter } from './routes'
import { Toaster } from '@/components/ui/sonner'
import { useErrorHandler } from '@/hooks/useErrorHandler'

function AppContent() {
  // Initialize global error handling
  useErrorHandler()

  return (
    <>
      <AppRouter />
      <Toaster position="top-right" richColors />
    </>
  )
}

function App() {
  return <AppContent />
}

export default App
