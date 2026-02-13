
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { LucideHome, LucideArrowLeft, LucideSearch } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export const NotFoundPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-lg w-full space-y-6">
        {/* Large 404 Display */}
        <div className="text-center space-y-4">
          <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
            404
          </div>
          <h1 className="text-4xl font-bold text-white">Page Not Found</h1>
          <p className="text-lg text-muted-foreground">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        {/* Helpful Cards */}
        <div className="grid grid-cols-1 gap-3">
          <button
            onClick={() => navigate('/')}
            className="bg-white text-primary dark:bg-black dark:text-white flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-white/50 transition-all text-left group"
          >
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <LucideHome className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Go to Dashboard</p>
              <p className="text-sm text-muted-foreground">Return to your dashboard</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/exams')}
            className="bg-white text-primary dark:bg-black dark:text-white flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-white/50 transition-all text-left group"
          >
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
              <LucideSearch className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="font-medium">Browse Exams</p>
              <p className="text-sm text-muted-foreground">View available examinations</p>
            </div>
          </button>

          <button
            onClick={() => navigate(-1)}
            className="bg-white text-primary dark:bg-black dark:text-white flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-white/50 transition-all text-left group"
          >
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
              <LucideArrowLeft className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="font-medium">Go Back</p>
              <p className="text-sm text-muted-foreground">Return to previous page</p>
            </div>
          </button>
        </div>

        {/* Contact Support */}
        <Card className="border-border/50 bg-white/10 dark:bg-black/10">
          <CardContent className="pt-6">
            <p className="text-sm text-white dark:text-black text-center mb-4">
              Need help? Contact our support team or check your URL for typos.
            </p>
            <a
              href="mailto:support@example.com"
              className="text-primary hover:underline text-sm font-medium"
            >
              support@example.com
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
