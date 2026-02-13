import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { useAuthStore } from "@/store/useAuthStore"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { LucideCamera, LucideShield } from "lucide-react"
import { toast } from "sonner"

export const ProfilePage = () => {
  const { user } = useAuthStore()

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success("Profile updated successfully!")
  }

  return (
    <DashboardLayout role={(user?.role || 'student').toLowerCase() as 'student' | 'admin'}>
      <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Avatar Card */}
          <Card className="border-none shadow-sm md:col-span-1">
            <CardContent className="p-8 text-center flex flex-col items-center">
              <div className="relative group">
                <div className="h-32 w-32 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold border-4 border-background shadow-xl">
                  {user?.firstName?.charAt(0)}
                </div>
                <button className="absolute bottom-0 right-0 h-10 w-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                  <LucideCamera className="h-5 w-5" />
                </button>
              </div>
              <h3 className="mt-6 text-xl font-bold">{user?.firstName} {user?.lastName}</h3>
              <p className="text-sm text-muted-foreground uppercase tracking-widest mt-1">{user?.role}</p>
              
              <div className="mt-8 w-full space-y-3">
                 <div className="p-3 bg-green-500/10 rounded-lg flex items-center justify-between text-xs text-green-600">
                    <span className="flex items-center gap-1"><LucideShield className="h-3 w-3" /> Account Verified</span>
                 </div>
              </div>
            </CardContent>
          </Card>

          {/* Details Form */}
          <Card className="border-none shadow-sm md:col-span-2">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Manage your public profile and contact details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdate} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" defaultValue={user?.firstName} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" defaultValue={user?.lastName} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" defaultValue={user?.email} disabled />
                  <p className="text-xs text-muted-foreground">Email cannot be changed manually. Contact support.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" defaultValue={user?.phoneNumber || ''} placeholder="+234 800 000 0000" />
                </div>
                
                <div className="pt-4 border-t flex justify-end gap-3">
                  <Button variant="outline" type="button">Cancel</Button>
                  <Button type="submit">Save Changes</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
