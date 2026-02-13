import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { LucideLoader2, LucideArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import logoImg from '@/assets/images/logo.png';

export const ForgotPasswordPage = ({ role }: { role: 'student' | 'admin' }) => {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    // Simulate API call to backend
    setTimeout(() => {
      setIsSent(true)
      toast.success("Recovery email sent!")
      setIsLoading(false)
    }, 1500)
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${role === 'admin' ? 'bg-slate-950' : 'bg-muted/30'}`}>
      <Card className={`w-full max-w-md shadow-xl border-none ${role === 'admin' ? 'bg-slate-900 text-slate-100' : ''}`}>
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-xl bg-transparent flex items-center justify-center overflow-hidden">
               <img src={logoImg} alt="Logo" className={cn("h-14 w-auto object-contain", role === 'admin' && "brightness-0 invert")} />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
          <CardDescription className={role === 'admin' ? 'text-slate-400' : ''}>
            {isSent 
              ? "Check your inbox for further instructions" 
              : `Enter your ${role} email to receive a recovery link`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isSent ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className={role === 'admin' ? 'text-slate-200' : ''}>Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="m@example.com" 
                  className={role === 'admin' ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500' : ''}
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" className={`w-full ${role === 'admin' ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : ''}`} disabled={isLoading}>
                {isLoading && <LucideLoader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Reset Link
              </Button>
            </form>
          ) : (
            <div className="text-center py-4">
              <p className={`mb-6 ${role === 'admin' ? 'text-slate-300' : 'text-muted-foreground'}`}>
                If an account exists for {email}, you will receive an email shortly with a link to reset your password.
              </p>
              <Button variant="outline" className="w-full" onClick={() => setIsSent(false)}>
                Try another email
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-center text-sm">
          <Link to={role === 'admin' ? '/admin/login' : '/login'} className={`flex items-center gap-2 font-medium hover:underline ${role === 'admin' ? 'text-indigo-400' : 'text-primary'}`}>
            <LucideArrowLeft className="h-4 w-4" /> Back to login
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
