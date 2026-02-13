import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { LucideBell, LucideLock, LucideMonitor } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"
import { authAPI } from "@/services/api"

export const SettingsPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      toast.error("All password fields are required")
      return
    }
    
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New passwords do not match")
      return
    }
    
    if (passwords.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters")
      return
    }
    
    if (passwords.currentPassword === passwords.newPassword) {
      toast.error("New password must be different from current password")
      return
    }

    try {
      setIsLoading(true)
      await authAPI.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })
      
      toast.success("Password updated successfully!")
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to update password"
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DashboardLayout role="student">
      <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Platform Settings</h1>
          <p className="text-muted-foreground mt-1">Customize your experience and manage account security.</p>
        </div>

        <div className="grid gap-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LucideBell className="h-5 w-5 text-primary" /> Notifications
              </CardTitle>
              <CardDescription>Choose how you receive updates about exams and results.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-notif">Email Notifications</Label>
                <Switch id="email-notif" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="exam-reminders">Exam Reminders</Label>
                <Switch id="exam-reminders" defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LucideLock className="h-5 w-5 text-destructive" /> Security
              </CardTitle>
              <CardDescription>Update your password and manage active sessions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handlePasswordChange}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current-pass">Current Password</Label>
                    <Input 
                      id="current-pass" 
                      type="password"
                      value={passwords.currentPassword}
                      onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                      disabled={isLoading}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-pass">New Password</Label>
                      <Input 
                        id="new-pass" 
                        type="password"
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-pass">Confirm Password</Label>
                      <Input 
                        id="confirm-pass" 
                        type="password"
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="mt-2" disabled={isLoading}>
                    {isLoading ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LucideMonitor className="h-5 w-5 text-indigo-500" /> Accessibility
              </CardTitle>
              <CardDescription>Adjust the interface to your visual needs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="high-contrast">High Contrast Mode</Label>
                <Switch id="high-contrast" />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="large-text">Large Text (120%)</Label>
                <Switch id="large-text" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
