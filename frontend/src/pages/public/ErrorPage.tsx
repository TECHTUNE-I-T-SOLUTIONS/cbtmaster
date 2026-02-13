import { Button } from '@/components/ui/button'
import { Card, CardContent } from "@/components/ui/card"
import { LucideHome, LucideAlertTriangle, LucideRefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface ErrorPageProps {
  statusCode?: number
  title?: string
  message?: string
  error?: Error | string
}

export const ErrorPage = ({
  statusCode = 500,
  title = 'Server Error',
  message = 'Something went wrong on our end. Our team has been notified and is working to fix this.',
  error,
}: ErrorPageProps) => {
  const navigate = useNavigate()

  const handleRetry = () => {
    window.location.reload()
  }

  const handleHome = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-lg w-full space-y-6">
        {/* Status Code Display */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center">
              <LucideAlertTriangle className="h-10 w-10 text-destructive" />
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-black text-white">{statusCode}</h1>
            <h2 className="text-2xl font-bold text-white mt-2">{title}</h2>
          </div>
        </div>

        {/* Error Message Card */}
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center mb-4">{message}</p>
            {error && process.env.NODE_ENV === 'development' && (
              <details className="mt-4 p-3 bg-muted rounded border text-xs">
                <summary className="cursor-pointer font-medium mb-2">Error Details (Dev)</summary>
                <pre className="text-muted-foreground overflow-auto max-h-32 whitespace-pre-wrap break-words">
                  {typeof error === 'string' ? error : error.toString()}
                </pre>
              </details>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleRetry}
            className="w-full"
            variant="default"
          >
            <LucideRefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
          <Button
            onClick={handleHome}
            variant="outline"
            className="w-full"
          >
            <LucideHome className="mr-2 h-4 w-4" />
            Go Home
          </Button>
        </div>

        {/* Status Info */}
        <Card className="border-border/50 bg-muted/20">
          <CardContent className="pt-6 text-xs text-muted-foreground text-center space-y-2">
            <p>Error ID: {Date.now()}</p>
            <p>If the problem persists, contact support at support@example.com</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ErrorPage
