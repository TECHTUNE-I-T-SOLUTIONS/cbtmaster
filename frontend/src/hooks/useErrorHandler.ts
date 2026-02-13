import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export const useErrorHandler = () => {
  const navigate = useNavigate()

  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled Promise Rejection:', event.reason)
      toast.error('An unexpected error occurred')
      // Prevent default error handling
      event.preventDefault()
    }

    // Handle global errors
    const handleError = (event: ErrorEvent) => {
      console.error('Global Error:', event.error)
      // You could send this to a logging service
      // logErrorToService(event.error)
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [navigate])

  return {
    throwError: (message: string, statusCode: number = 500) => {
      throw new Error(message)
    },
    logError: (error: Error | string, context?: string) => {
      const errorMessage = typeof error === 'string' ? error : error.message
      console.error(`[${context || 'Error'}]`, errorMessage)
      // Send to logging service if needed
    },
  }
}

/**
 * Global error logging service
 * Replace with your actual logging provider (e.g., Sentry, LogRocket)
 */
export const errorLogger = {
  log: (message: string, error?: Error | string) => {
    const timestamp = new Date().toISOString()
    const errorData = {
      timestamp,
      message,
      error: typeof error === 'string' ? error : error?.message || error,
      url: window.location.href,
      userAgent: navigator.userAgent,
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('[ErrorLogger]', errorData)
    }

    // TODO: Send to logging service
    // sendToLoggingService(errorData)
  },

  info: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.info(message, data)
    }
  },

  warn: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn(message, data)
    }
  },
}
