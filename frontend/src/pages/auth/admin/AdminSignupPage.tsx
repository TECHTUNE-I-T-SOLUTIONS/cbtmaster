import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/useAuthStore"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { LucideLoader2 } from "lucide-react"
import logoImg from '@/assets/images/logo.png'
import { authAPI } from "@/services/api"

export const AdminSignupPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    dateOfBirth: '',
  })
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({
      ...prev,
      [id]: value
    }))
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      // Make API call to backend admin signup endpoint
      const response = await authAPI.adminSignup({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        ...(formData.phoneNumber && { phoneNumber: formData.phoneNumber }),
        ...(formData.dateOfBirth && { dateOfBirth: new Date(formData.dateOfBirth).toISOString() }),
      })

      const { user, token } = response.data

      // Login with actual backend response
      login(user, token)
      toast.success("Administrator account created successfully")
      navigate("/admin")
    } catch (error: any) {
      console.error("Admin signup error:", error)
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
          <CardTitle className="text-2xl font-bold tracking-tight">Admin Registration</CardTitle>
          <CardDescription className="text-slate-400">
            Set up your administrator account to manage exams and students
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-slate-200">First Name</Label>
                <Input 
                  id="firstName" 
                  placeholder="Admin" 
                  className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-slate-200">Last Name</Label>
                <Input 
                  id="lastName" 
                  placeholder="User" 
                  className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-200">Admin Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@institution.edu" 
                className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                value={formData.email}
                onChange={handleInputChange}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-200">Master Password</Label>
              <Input 
                id="password" 
                type="password" 
                className="bg-slate-800 border-slate-700 text-slate-100"
                value={formData.password}
                onChange={handleInputChange}
                required 
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-slate-200 text-xs">Phone (Optional)</Label>
                <Input 
                  id="phoneNumber" 
                  type="tel"
                  placeholder="+1234567890" 
                  className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth" className="text-slate-200 text-xs">Date of Birth (Optional)</Label>
                <Input 
                  id="dateOfBirth" 
                  type="date" 
                  className="bg-slate-800 border-slate-700 text-slate-100"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white" disabled={isLoading}>
              {isLoading && <LucideLoader2 className="mr-2 h-4 w-4 animate-spin" />}
              Register Administrator
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center gap-2 text-sm text-slate-500">
          <p>Already have an admin account? <Link to="/admin/login" className="text-indigo-400 hover:underline">Sign in</Link></p>
          <Link to="/" className="hover:text-slate-300 transition-colors mt-2">Return to Homepage</Link>
        </CardFooter>
      </Card>
    </div>
  )
}
