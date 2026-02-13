import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { LucideGlobe, LucideUser, LucideLock, LucideLogOut, LucideArrowRight } from "lucide-react"
import { toast } from "sonner"
import { useEffect, useState } from "react"
import { adminAPI } from "@/services/api"
import { useAuthStore } from "@/store/useAuthStore"

interface SecuritySettings {
  mobileAppAccess: boolean
  ipWhitelisting: boolean
}

interface AdminProfile {
  name: string
  email: string
  institution: string
  role: string
  lastLogin: string
}

export const AdminSecurity = () => {
  const { user } = useAuthStore()
  const [settings, setSettings] = useState<SecuritySettings>({
    mobileAppAccess: true,
    ipWhitelisting: false,
  })
  const [profile] = useState<AdminProfile>({
    name: user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Admin User',
    email: user?.email || 'admin@school.com',
    institution: 'Your Institution Name',
    role: 'System Administrator',
    lastLogin: new Date().toLocaleString(),
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true)
        const res = await adminAPI.getSecuritySettings()
        // Ensure we get an object with settings
        const settingsData = res.data || settings
        setSettings(settingsData)
      } catch (err: any) {
        console.error('Error fetching security settings:', err)
        // Use defaults if API fails
      } finally {
        setIsLoading(false)
      }
    }

    fetchSettings()
  }, [])

  const handleToggle = (key: keyof SecuritySettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      await adminAPI.updateSecuritySettings(settings)
      toast.success("Security settings updated successfully!")
    } catch (err) {
      console.error('Error saving security settings:', err)
      toast.error("Failed to update security settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = () => {
    toast.info("Password reset functionality is available through your account settings")
  }

  const handleLogout = () => {
    useAuthStore.getState().logout()
    window.location.href = '/login'
  }

  if (isLoading) {
    return (
      <DashboardLayout role="admin">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading security settings...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="admin">
      <div className="max-w-8xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Security & Account</h1>
          <p className="text-muted-foreground mt-1">Manage your admin profile and platform access controls.</p>
        </div>

        <div className="grid gap-6">
          {/* ADMIN PROFILE CARD */}
          <Card className="border-none shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LucideUser className="h-5 w-5 text-primary" /> Admin Profile
              </CardTitle>
              <CardDescription>Your account information and security settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Full Name</Label>
                  <p className="text-lg font-semibold">{profile.name}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Email Address</Label>
                  <p className="text-lg font-semibold">{profile.email}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Role</Label>
                  <p className="text-lg font-semibold text-primary">{profile.role}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex flex-col gap-3">
                <Label className="text-sm text-muted-foreground">Account Security</Label>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleChangePassword}
                    className="gap-2"
                  >
                    <LucideLock className="h-4 w-4" /> Change Password
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleLogout}
                    className="gap-2 text-destructive hover:text-destructive"
                  >
                    <LucideLogOut className="h-4 w-4" /> Logout
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <label className="text-muted-foreground">Last Login</label>
                <p className="font-mono">{profile.lastLogin}</p>
              </div>
            </CardContent>
          </Card>

          {/* PLATFORM ACCESS SETTINGS */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LucideGlobe className="h-5 w-5 text-indigo-500" /> Platform Access
              </CardTitle>
              <CardDescription>Configure global access rules for your CBT administration system.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border">
                <div className="space-y-0.5">
                  <Label className="text-base">Mobile App Access</Label>
                  <p className="text-sm text-muted-foreground">Allow students to take exams via the mobile application.</p>
                </div>
                <Switch 
                  checked={settings.mobileAppAccess}
                  onCheckedChange={() => handleToggle('mobileAppAccess')}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">IP Whitelisting</Label>
                  <p className="text-sm text-muted-foreground">Restrict exam access to specific institutional IP addresses.</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="gap-2"
                  disabled={!settings.ipWhitelisting}
                  onClick={() => {
                    if (settings.ipWhitelisting) {
                      toast.info("IP whitelist management panel - managed through security dashboard")
                    } else {
                      toast.info("Enable IP Whitelisting first to configure IP restrictions")
                    }
                  }}
                >
                  Configure <LucideArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
            <div className="p-6 border-t flex justify-end gap-2">
               <Button variant="outline" onClick={() => window.location.reload()}>Reset</Button>
               <Button onClick={handleSave} disabled={isSaving}>
                 {isSaving ? 'Saving...' : 'Save Settings'}
               </Button>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
