import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/useAuthStore"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { LucideShieldCheck, LucideLoader2 } from "lucide-react"
import logoImg from '@/assets/images/logo.png'
import { authAPI } from "@/services/api"

export const AdminLoginPage = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      // Make API call to backend admin login endpoint
      const response = await authAPI.adminLogin({
        email,
        password,
      })

      const { user, token } = response.data

      // Verify user is admin (case-insensitive)
      if (user.role?.toLowerCase() !== 'admin') {
        toast.error("Admin access required")
        return
      }

      // Login with actual backend response
      login(user, token)
      toast.success("Welcome to Admin Console")
      navigate("/admin")
    } catch (error: any) {
      console.error("Admin login error:", error)
      // Error toast is already handled by the API interceptor
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <Card className="w-full max-w-md shadow-2xl border-slate-800 bg-slate-900 text-slate-100">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-xl bg-transparent flex items-center justify-center overflow-hidden">
               <img src={logoImg} alt="Logo" className="h-14 w-auto object-contain brightness-0 invert" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Admin Portal</CardTitle>
          <CardDescription className="text-slate-400">
            Secure access for examination administrators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-200">Admin Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@cbtmaster.com" 
                className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" title="password" className="text-slate-200">Secure Password</Label>
              <Input 
                id="password" 
                type="password" 
                className="bg-slate-800 border-slate-700 text-slate-100"
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white" disabled={isLoading}>
              {isLoading && <LucideLoader2 className="mr-2 h-4 w-4 animate-spin" />}
              Access Dashboard
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-slate-500">
          <Link to="/" className="hover:text-slate-300 transition-colors">Return to Homepage</Link>
        </CardFooter>
      </Card>
    </div>
  )
}
