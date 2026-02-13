import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { LucideSettings, LucidePlus, LucideClock, LucideUsers, LucidePlay, LucideMoreVertical, LucideEdit2, LucideTrash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { ExamFormModal } from "@/components/admin/modals/ExamFormModal"

interface ExamData {
  id: number | string
  title: string
  subject: string
  duration: number
  totalQuestions: number
  passPercentage: number
  status: string
  enrollmentCount?: number
  startTime?: string
  endTime?: string
  createdAt: string
  durationMinutes?: number
  questionIds?: number[]
}

export const AdminExams = () => {
  const [exams, setExams] = useState<ExamData[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [questions, setQuestions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [selectedExam, setSelectedExam] = useState<ExamData | null>(null)

  const fetchExams = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const res = await adminAPI.getExams({ limit: 50 })
      const examsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
      setExams(examsData)
    } catch (err: any) {
      console.error('Error fetching exams:', err)
      setError(err.message || 'Failed to load exams')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchSubjects = async () => {
    try {
      const res = await adminAPI.getSubjects()
      const subjectsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
      setSubjects(subjectsData)
    } catch (err) {
      console.error('Error fetching subjects:', err)
    }
  }

  const fetchQuestions = async () => {
    try {
      const res = await adminAPI.getQuestions({ limit: 1000 })
      const questionsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
      setQuestions(questionsData)
    } catch (err) {
      console.error('Error fetching questions:', err)
    }
  }

  const handleCreateExam = () => {
    setSelectedExam(null)
    setShowModal(true)
  }

  const handleEditExam = (exam: ExamData) => {
    setSelectedExam(exam)
    setShowModal(true)
  }

  const handleDeleteExam = async (examId: number | string) => {
    if (!confirm('Are you sure you want to delete this exam?')) return

    try {
      const exam = exams.find(e => e.id === examId)
      
      await adminAPI.deleteExam(examId as number)
      
      // Log deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Exam',
        entityId: examId as number,
        description: `Deleted exam: "${exam?.title}"`,
        status: 'Success',
      })
      
      toast.success('Exam deleted successfully')
      fetchExams()
    } catch (err: any) {
      console.error('Error deleting exam:', err)
      
      // Log failed deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Exam',
        entityId: examId as number,
        description: 'Failed to delete exam',
        status: 'Failed',
      })
      
      toast.error(err.response?.data?.message || 'Failed to delete exam')
    }
  }

  useEffect(() => {
    fetchExams()
    fetchSubjects()
    fetchQuestions()
  }, [])

  const getExamStatus = (exam: ExamData) => {
    if (exam.status) return exam.status
    const now = new Date()
    const startTime = exam.startTime ? new Date(exam.startTime) : null
    const endTime = exam.endTime ? new Date(exam.endTime) : null
    
    if (!startTime || !endTime) return 'Draft'
    if (now < startTime) return 'Scheduled'
    if (now >= startTime && now <= endTime) return 'Active'
    return 'Completed'
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Exam Configuration</h1>
            <p className="text-muted-foreground mt-1">Schedule exams, set timers, and define proctoring rules.</p>
          </div>
          <Button onClick={handleCreateExam}><LucidePlus className="mr-2 h-4 w-4" /> Create Exam</Button>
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
        ) : (
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>All Examinations</CardTitle>
              <CardDescription>Manage your scheduled and live examination sessions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Title</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>Pass Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exams.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No exams created yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    exams.map((exam) => (
                      <TableRow key={exam.id} className="group">
                        <TableCell className="font-bold">
                          <div>{exam.title}</div>
                          <div className="text-sm text-muted-foreground">{exam.subject}</div>
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1.5 text-sm">
                            <LucideClock className="h-4 w-4" /> {exam.durationMinutes || exam.duration || 0}m
                          </span>
                        </TableCell>
                        <TableCell className="text-sm">
                          {exam.totalQuestions || exam.questionIds?.length || 0} questions
                        </TableCell>
                        <TableCell className="text-sm">
                          {exam.passPercentage || 50}%
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            getExamStatus(exam) === "Active" ? "default" : 
                            getExamStatus(exam) === "Draft" ? "secondary" : "outline"
                          }>
                            {getExamStatus(exam)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><LucideMoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditExam(exam)}>
                                <LucideEdit2 className="h-3 w-3 mr-2" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem>View Results</DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive cursor-pointer"
                                onClick={() => handleDeleteExam(exam.id)}
                              >
                                <LucideTrash2 className="h-3 w-3 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        <ExamFormModal
          open={showModal}
          onOpenChange={setShowModal}
          exam={selectedExam}
          subjects={subjects}
          questions={questions}
          onSuccess={async (details) => {
            // Log the operation
            if (details) {
              await adminAPI.createLog({
                action: details.action,
                entityType: 'Exam',
                entityId: null,
                description: `${details.action} exam: "${details.title}" in ${details.subject}`,
                status: 'Success',
              })
            }
            fetchExams()
          }}
        />
      </div>
    </DashboardLayout>
  )
}

