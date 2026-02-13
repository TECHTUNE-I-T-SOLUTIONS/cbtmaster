import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/useAuthStore"
import { LucideLayoutDashboard, LucideBookOpen, LucideClipboardList, LucideBarChart3, LucideUser, LucideSettings, LucideLogOut, LucideMoon, LucideSun, LucideUsers, LucideActivity, LucideShieldAlert } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import logoImg from '@/assets/images/logo.png'
import { LogoutConfirmationDialog } from "./LogoutConfirmationDialog"

export const DashboardLayout = ({ children, role }: { children: React.ReactNode, role: 'student' | 'admin' }) => {
  const { user, theme, toggleTheme } = useAuthStore()
  const location = useLocation()
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  const studentLinks = [
    { title: "Dashboard", icon: LucideLayoutDashboard, path: "/dashboard" },
    { title: "Browse Subjects", icon: LucideBookOpen, path: "/subjects" },
    { title: "Mock Exams", icon: LucideClipboardList, path: "/exams" },
    { title: "Results & Analytics", icon: LucideBarChart3, path: "/results" },
    { title: "My Profile", icon: LucideUser, path: "/profile" },
    { title: "Settings", icon: LucideSettings, path: "/settings" },
  ]

  const adminLinks = [
    { title: "Admin Overview", icon: LucideLayoutDashboard, path: "/admin" },
    { title: "Student Management", icon: LucideUsers, path: "/admin/students" },
    { title: "Subjects", icon: LucideBookOpen, path: "/admin/subjects" },
    { title: "Question Bank", icon: LucideClipboardList, path: "/admin/questions" },
    { title: "Exam Config", icon: LucideSettings, path: "/admin/exams" },
    { title: "System Logs", icon: LucideActivity, path: "/admin/logs" },
    { title: "Security", icon: LucideShieldAlert, path: "/admin/security" },
  ]

  const links = role === 'admin' ? adminLinks : studentLinks

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/20 text-foreground transition-colors duration-300">
        <Sidebar collapsible="icon" className="border-r bg-background">
          <SidebarHeader className="p-2 border-b">
            <Link to="/" className="flex items-center gap-2 font-bold text-primary overflow-hidden">
              <div className="h-8 w-8 rounded-lg bg-transparent flex items-center justify-center shrink-0">
                <img src={logoImg} alt="Logo" className="h-6 w-6 object-contain" />
              </div>
              <span className="truncate group-data-[collapsible=icon]:hidden text-lg tracking-tight">CBT Master</span>
            </Link>
          </SidebarHeader>
          
          <SidebarContent className="p-2">
            <SidebarMenu>
              {links.map((link) => (
                <SidebarMenuItem key={link.path}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location.pathname === link.path}
                    tooltip={link.title}
                    className={cn(
                      "transition-all duration-200",
                      location.pathname === link.path ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <Link to={link.path}>
                      <link.icon className="h-5 w-5" />
                      <span className="font-medium">{link.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-2 border-t mt-auto space-y-1">
             <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={toggleTheme} tooltip="Toggle Theme" className="hover:bg-muted">
                     {theme === 'dark' ? <LucideSun className="h-5 w-5 text-white" /> : <LucideMoon className="h-5 w-5 text-black" />}
                     <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => setLogoutDialogOpen(true)} className="text-destructive hover:text-destructive hover:bg-destructive/10" tooltip="Logout">
                    <LucideLogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
             </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-col bg-background/50">
          <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background/80 backdrop-blur-md px-6 sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="hover:bg-muted" />
              <div className="h-4 w-px bg-border mx-2" />
              <h2 className="text-sm font-semibold text-foreground tracking-tight">
                {links.find(l => l.path === location.pathname)?.title || 'Overview'}
              </h2>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-none">{user?.firstName} {user?.lastName}</p>
                <p className="text-[10px] font-bold text-muted-foreground mt-1 uppercase tracking-widest bg-muted px-1.5 py-0.5 rounded w-max">
                  {user?.role}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border-2 border-background shadow-sm">
                {user?.firstName?.charAt(0)}
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-[1400px] mx-auto">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
      <LogoutConfirmationDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen} />
    </SidebarProvider>
  )
}
