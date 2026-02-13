import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { LucideClipboardList, LucideClock, LucidePlay, LucideHistory } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link, useSearchParams } from "react-router-dom"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useEffect, useState } from "react"
import { studentAPI } from "@/services/api"

interface Exam {
  id: number
  title: string
  description?: string
  subject?: { id: number; name: string }
  durationMinutes: number
  totalQuestions: number
  isActive: boolean
  startTime: string
  endTime: string
}

export const ExamsPage = () => {
  const [searchParams] = useSearchParams()
  const subjectFilter = searchParams.get('subject')
  const [exams, setExams] = useState<Exam[]>([])
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchExams = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const params = subjectFilter ? { subjectId: parseInt(subjectFilter) } : {}
        const response = await studentAPI.getExams({ ...params, limit: 100 })
        setExams(response.data || [])
      } catch (err) {
        console.error('Error fetching exams:', err)
        setError('Failed to load exams')
      } finally {
        setIsLoading(false)
      }
    }

    fetchExams()
  }, [subjectFilter])

  const getExamStatus = (exam: Exam) => {
    const startTime = new Date(exam.startTime)
    const endTime = new Date(exam.endTime)
    const now = new Date()

    // Show "Completed" only if exam has ended
    if (now > endTime) return 'Completed'
    // Show "Available" for any upcoming or currently active exams
    return 'Available'
  }

  const filteredExams = exams.filter(exam => {
    const status = getExamStatus(exam)
    if (filter === 'all') return true
    if (filter === 'available') return status === 'Available'
    if (filter === 'completed') return status === 'Completed'
    return true
  })

  return (
    <DashboardLayout role="student">
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Available Examinations</h1>
            <p className="text-muted-foreground mt-1">Select an exam to start your proctored session.</p>
          </div>
          <Tabs value={filter} onValueChange={setFilter} className="w-[400px]">
            <TabsList>
              <TabsTrigger value="all">All Exams</TabsTrigger>
              <TabsTrigger value="available">Available</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading exams...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-destructive">{error}</p>
            </div>
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-muted-foreground">No exams found</p>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredExams.map((exam) => {
              const status = getExamStatus(exam)
              return (
                <Card key={exam.id} className="border-none shadow-sm flex flex-col group">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={status === "Available" ? "default" : "secondary"}>
                        {status}
                      </Badge>
                      <Badge variant="outline">{exam.durationMinutes}m</Badge>
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{exam.title}</CardTitle>
                    <CardDescription>{exam.subject?.name || 'General'}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="flex items-center gap-6 text-sm text-muted-foreground mt-2">
                      <div className="flex items-center gap-1.5">
                        <LucideClock className="h-4 w-4" /> {exam.durationMinutes}m
                      </div>
                      <div className="flex items-center gap-1.5">
                        <LucideClipboardList className="h-4 w-4" /> {exam.totalQuestions} Qs
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0">
                    {status === "Available" ? (
                      <Button className="w-full h-11" asChild>
                        <Link to={`/exam/${exam.id}`}>
                          Start Examination <LucidePlay className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    ) : (
                      <Button variant="outline" className="w-full h-11" asChild>
                        <Link to="/results">
                          View Results <LucideHistory className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
        </div>
    </DashboardLayout>
  )
}