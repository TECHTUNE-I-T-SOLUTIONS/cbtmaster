import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { LucideSearch, LucideUpload, LucidePlus, LucideEdit2, LucideTrash2, LucideBookOpen, LucideMoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { QuestionFormModal } from "@/components/admin/modals/QuestionFormModal"
import { BulkImportModal } from "@/components/admin/modals/BulkImportModal"

interface Question {
  id: number | string
  text: string
  questionText?: string
  subject: string
  subjectId?: number
  options?: any[]
  examId?: number | string
  type?: string
  difficultyLevel?: string
  createdAt?: string
}

export const AdminQuestions = () => {
  const [questions, setQuestions] = useState<Question[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showQuestionModal, setShowQuestionModal] = useState(false)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)

  const fetchQuestions = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const res = await adminAPI.getQuestions({ limit: 100 })
      const questionsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
      setQuestions(questionsData)
    } catch (err: any) {
      console.error('Error fetching questions:', err)
      setError(err.message || 'Failed to load questions')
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

  const handleBulkImport = () => {
    setShowBulkModal(true)
  }

  const handleAddQuestion = () => {
    setSelectedQuestion(null)
    setShowQuestionModal(true)
  }

  const handleEditQuestion = (question: Question) => {
    setSelectedQuestion(question)
    setShowQuestionModal(true)
  }

  const handleDeleteQuestion = async (questionId: number | string) => {
    if (!confirm('Are you sure you want to delete this question?')) return

    try {
      const question = questions.find(q => q.id === questionId)
      const numericId = typeof questionId === 'string' ? parseInt(questionId, 10) : questionId
      
      await adminAPI.deleteQuestion(numericId)
      
      // Log deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Question',
        entityId: numericId,
        description: `Deleted question: "${question?.text?.substring(0, 50)}..."`,
        status: 'Success',
      })
      
      toast.success('Question deleted successfully')
      fetchQuestions()
    } catch (err: any) {
      console.error('Error deleting question:', err)
      
      // Log failed deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Question',
        entityId: typeof questionId === 'string' ? parseInt(questionId, 10) : questionId,
        description: 'Failed to delete question',
        status: 'Failed',
      })
      
      toast.error(err.message || 'Failed to delete question')
    }
  }

  useEffect(() => {
    fetchQuestions()
    fetchSubjects()
  }, [])

  // Helper function to get subject name from subjectId
  const getSubjectName = (subjectId?: number) => {
    if (!subjectId) return 'Unknown'
    const subject = subjects.find(s => s.id === subjectId)
    return subject?.name || 'Unknown'
  }

  const filteredQuestions = questions.filter(q => {
    const text = (q.text || q.questionText || '').toLowerCase()
    const subjectName = q.subject || getSubjectName(q.subjectId)
    return text.includes(searchTerm.toLowerCase()) || subjectName.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const totalQuestions = questions.length

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
            <p className="text-muted-foreground mt-1">Manage your centralized repository of examination questions.</p>
          </div>
          <div className="flex gap-3">
             <Button variant="outline" onClick={handleBulkImport}><LucideUpload className="mr-2 h-4 w-4" /> Bulk Import</Button>
             <Button onClick={handleAddQuestion}><LucidePlus className="mr-2 h-4 w-4" /> Add Question</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           <Card className="p-4 border-none shadow-sm flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                <LucideBookOpen className="h-5 w-5" />
              </div>
              <div>
                 <p className="text-2xl font-bold">{totalQuestions.toLocaleString()}</p>
                 <p className="text-xs text-muted-foreground uppercase">Total Questions</p>
              </div>
           </Card>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading questions...</p>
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
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative w-full md:w-96">
                  <LucideSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search questions by keyword..." 
                    className="pl-10 h-11"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[500px]">Question Text</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Options</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQuestions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No questions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredQuestions.map((q) => (
                      <TableRow key={q.id}>
                        <TableCell className="font-medium truncate max-w-[400px]">
                          {q.text || q.questionText}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{q.subject || getSubjectName(q.subjectId)}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {q.options?.length || 0} options
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><LucideMoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditQuestion(q)}>
                                <LucideEdit2 className="h-3 w-3 mr-2" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive cursor-pointer"
                                onClick={() => handleDeleteQuestion(Number(q.id))}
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

        <QuestionFormModal
          open={showQuestionModal}
          onOpenChange={setShowQuestionModal}
          question={selectedQuestion}
          subjects={subjects}
          onSuccess={async (details) => {
            // Log the operation
            if (details) {
              await adminAPI.createLog({
                action: details.action,
                entityType: 'Question',
                entityId: null,
                description: `${details.action} question: "${details.text.substring(0, 50)}..." in ${details.subject}`,
                status: 'Success',
              })
            }
            fetchQuestions()
          }}
        />

        <BulkImportModal
          open={showBulkModal}
          onOpenChange={setShowBulkModal}
          onSuccess={async (details) => {
            // Log the operation
            if (details) {
              await adminAPI.createLog({
                action: details.action,
                entityType: 'Question',
                entityId: null,
                description: `Bulk imported questions from ${details.fileName}`,
                status: 'Success',
              })
            }
            fetchQuestions()
          }}
        />
      </div>
    </DashboardLayout>
  )
}
