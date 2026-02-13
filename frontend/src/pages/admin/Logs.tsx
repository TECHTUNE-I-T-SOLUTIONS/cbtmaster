import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { LucideActivity, LucideUser, LucideTerminal, LucideAlertTriangle, LucideCheckCircle2, LucideShieldAlert, LucidePlusCircle, LucideEdit2, LucideTrash2 } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { cn, formatDateTime } from "@/lib/utils"
import { useEffect, useState } from "react"
import { adminAPI } from "@/services/api"

interface Log {
  id: number
  userId: number
  userName: string
  action: string
  entityType: string
  entityId: number | null
  description: string
  status: string
  createdAt: string
}

// Mock logs for demonstration - replace with real backend data
const mockLogs: Log[] = [
  { 
    id: 1, 
    userId: 1, 
    userName: "Admin User", 
    action: "CREATE", 
    entityType: "Subject", 
    entityId: 1,
    description: "Created subject Mathematics", 
    status: "Success",
    createdAt: new Date(Date.now() - 2 * 60000).toISOString()
  },
  { 
    id: 2, 
    userId: 1, 
    userName: "Admin User", 
    action: "CREATE", 
    entityType: "Question", 
    entityId: 1,
    description: "Created question in Mathematics", 
    status: "Success",
    createdAt: new Date(Date.now() - 15 * 60000).toISOString()
  },
]

export const AdminLogs = () => {
  const [logs, setLogs] = useState<Log[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setIsLoading(true)
        const res = await adminAPI.getLogs({ limit: 100 })
        // Ensure data is always an array
        const logsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
        // Map and validate log data
        const mappedLogs = logsData.map((log: any) => ({
          id: log.id,
          userId: log.userId,
          userName: log.userName || 'Unknown User',
          action: log.action || 'UNKNOWN',
          entityType: log.entityType || 'Unknown',
          entityId: log.entityId || null,
          description: log.description || '',
          status: log.status || 'Unknown',
          createdAt: log.createdAt || new Date().toISOString(),
        }))
        console.log('📋 Fetched logs:', mappedLogs)
        setLogs(mappedLogs.length > 0 ? mappedLogs : mockLogs)
      } catch (err: any) {
        console.error('Error fetching logs:', err)
        // Use mock logs as fallback for demonstration
        console.log('Using mock logs')
        setLogs(mockLogs)
      } finally {
        setIsLoading(false)
      }
    }

    fetchLogs()
  }, [])

  // Get icon based on action type
  const getActionIcon = (action: string) => {
    switch (action.toUpperCase()) {
      case 'CREATE': return <LucidePlusCircle className="h-4 w-4" />
      case 'UPDATE': return <LucideEdit2 className="h-4 w-4" />
      case 'DELETE': return <LucideTrash2 className="h-4 w-4" />
      case 'LOGIN': return <LucideUser className="h-4 w-4" />
      default: return <LucideActivity className="h-4 w-4" />
    }
  }

  // Map status to severity level and styling
  const getStatusSeverity = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success': return { level: 'low', color: "text-green-500 bg-green-500/10" }
      case 'failed': case 'error': return { level: 'high', color: "text-destructive bg-destructive/10" }
      default: return { level: 'medium', color: "text-amber-500 bg-amber-500/10" }
    }
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Logs & Activity</h1>
          <p className="text-muted-foreground mt-1">Real-time audit trail of all platform activities and security incidents.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
           {[
             { label: "Critical Events", value: logs.filter(l => getStatusSeverity(l.status).level === 'high').length.toString(), icon: LucideAlertTriangle, color: "text-destructive" },
             { label: "Successful Tasks", value: logs.filter(l => l.status.toLowerCase() === 'success').length.toString(), icon: LucideCheckCircle2, color: "text-green-500" },
             { label: "Total Logs", value: logs.length.toString(), icon: LucideUser, color: "text-primary" },
             { label: "Status", value: isLoading ? "Loading" : "Live", icon: LucideActivity, color: "text-blue-500" },
           ].map((stat, i) => (
             <Card key={i} className="border-none shadow-sm">
                <CardContent className="p-4 flex items-center gap-4">
                   <div className={cn("h-10 w-10 rounded-lg bg-muted flex items-center justify-center", stat.color)}>
                      <stat.icon className="h-5 w-5" />
                   </div>
                   <div>
                      <p className="text-xl font-bold leading-none">{stat.value}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{stat.label}</p>
                   </div>
                </CardContent>
             </Card>
           ))}
        </div>

        <Card className="border-none shadow-xl bg-card">
          <CardHeader className="border-b">
            <CardTitle className="text-lg">Audit Trail</CardTitle>
            <CardDescription>Filtering by 'All Events' across 'All Modules'</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Loading logs...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">No logs available</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="divide-y">
                  {logs.map((log) => {
                    const { color } = getStatusSeverity(log.status)
                    return (
                      <div key={log.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between group">
                        <div className="flex items-center gap-4 flex-1">
                          <div className={cn("h-8 w-8 rounded-full flex items-center justify-center", color)}>
                            {getActionIcon(log.action)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold">
                              <span className="text-primary font-bold">{log.action}</span>
                              {log.entityType && <span className="text-muted-foreground"> • {log.entityType}</span>}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {log.description || `${log.action} ${log.entityType} ${log.entityId ? `(ID: ${log.entityId})` : ''}`}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Initiated by <span className="text-foreground font-medium">{log.userName || 'Unknown'}</span> • {formatDateTime(log.createdAt)}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className={cn("opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0", color)}>
                          {log.status}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
