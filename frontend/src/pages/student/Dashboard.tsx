import { useAuthStore } from "@/store/useAuthStore"
import { useHydration } from "@/hooks/useHydration"
import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { LucideClipboardList, LucideCheckCircle2, LucideClock, LucideTrendingUp, LucideArrowUpRight, LucideArrowRight, LucideBookOpen, LucideGraduationCap, LucideBarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { useEffect, useState } from "react"
import { studentAPI } from "@/services/api"

interface Subject {
  id: number
  name: string
  description?: string
}

interface Exam {
  id: number
  title: string
  description?: string
  subject?: Subject
  durationMinutes: number
  totalQuestions: number
  startTime: string
  endTime: string
  isActive: boolean
}

interface Result {
  id: number
  examId: number
  examTitle?: string
  score: number
  grade?: string
  totalQuestions: number
  correctAnswers: number
  completedAt: string
}

export const StudentDashboard = () => {
  const isHydrated = useHydration()
  const { user } = useAuthStore()
  const [exams, setExams] = useState<Exam[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [stats, setStats] = useState({
    totalExams: 0,
    passed: 0,
    avgScore: 0,
    pending: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch data on mount - Hook must come BEFORE any conditional returns
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch results for stats
        const resultsRes = await studentAPI.getResults({ limit: 100 })
        const resultsData = resultsRes.data || []
        setResults(resultsData)

        // Calculate stats
        const totalExams = resultsData.length
        const passed = resultsData.filter((r: Result) => r.grade === 'A' || r.grade === 'B' || (r.score && r.score >= 50)).length
        const avgScore = totalExams > 0 
          ? resultsData.reduce((sum: number, r: Result) => sum + (r.score || 0), 0) / totalExams 
          : 0

        // Fetch upcoming exams
        const examsRes = await studentAPI.getExams({ limit: 10 })
        const examsData = examsRes.data || []
        
        // Filter exams that haven't ended yet
        const now = new Date()
        const upcomingExams = examsData.filter((e: Exam) => {
          const endTime = new Date(e.endTime)
          return endTime > now
        })
        setExams(upcomingExams)

        const pending = upcomingExams.filter((e: Exam) => {
          const startTime = new Date(e.startTime)
          return startTime > now
        }).length

        setStats({
          totalExams,
          passed,
          avgScore: Math.round(avgScore * 10) / 10,
          pending,
        })
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to load dashboard data')
      } finally {
        setIsLoading(false)
      }
    }

    if (isHydrated && user) {
      fetchData()
    }
  }, [isHydrated, user])

  // Early returns after all hooks
  if (!isHydrated) {
    return <DashboardLayout role="student"><div>Loading...</div></DashboardLayout>
  }

  if (!user) {
    return <DashboardLayout role="student"><div className="text-center py-10">No user data found. Please login again.</div></DashboardLayout>
  }

  const statsCards = [
    { title: "Total Exams", value: stats.totalExams.toString(), icon: LucideClipboardList, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Passed", value: stats.passed.toString(), icon: LucideCheckCircle2, color: "text-green-500", bg: "bg-green-500/10" },
    { title: "Avg. Score", value: `${stats.avgScore}%`, icon: LucideTrendingUp, color: "text-primary", bg: "bg-primary/10" },
    { title: "Pending", value: stats.pending.toString(), icon: LucideClock, color: "text-amber-500", bg: "bg-amber-500/10" },
  ]

  return (
    <DashboardLayout role="student">
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.firstName}! 👋</h1>
          <p className="text-muted-foreground mt-1">Here is what is happening with your studies today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat, i) => (
            <Card key={i} className="border-none shadow-sm overflow-hidden group">
              <CardContent className="p-6 relative">
                <div className={`h-12 w-12 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color} mb-4 group-hover:scale-110 transition-transform`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.title}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                <LucideArrowUpRight className="absolute top-4 right-4 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Upcoming Exams */}
          <Card className="lg:col-span-2 border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle>Upcoming Examinations</CardTitle>
                <CardDescription>Don't miss these scheduled proctored sessions.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/exams">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading exams...</div>
                ) : error ? (
                  <div className="text-center py-8 text-destructive">{error}</div>
                ) : exams.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No upcoming exams found</div>
                ) : (
                  exams.slice(0, 2).map((exam) => (
                    <div key={exam.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/20 hover:bg-muted/30 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center border">
                          <LucideClipboardList className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold">{exam.title}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <LucideClock className="h-3 w-3" /> {exam.durationMinutes}m
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <LucideClipboardList className="h-3 w-3" /> {exam.totalQuestions} Qs
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div className="hidden sm:block">
                            <p className="text-xs font-medium text-muted-foreground">{formatDate(exam.startTime)}</p>
                          <Badge variant="outline" className="mt-1">Available</Badge>
                        </div>
                        <Button asChild size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/exam/${exam.id}`}>Start <LucideArrowRight className="ml-2 h-4 w-4" /></Link>
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Resources</CardTitle>
              <CardDescription>Useful links for your studies.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start h-12" asChild>
                <Link to="/subjects">
                  <LucideBookOpen className="mr-3 h-5 w-5 text-primary" /> Browse Subjects
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start h-12" asChild>
                <Link to="/exams">
                  <LucideGraduationCap className="mr-3 h-5 w-5 text-green-500" /> All Exams
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start h-12" asChild>
                <Link to="/results">
                  <LucideBarChart3 className="mr-3 h-5 w-5 text-amber-500" /> Performance Review
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
