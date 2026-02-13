import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { LucideSearch, LucidePlus, LucideMoreVertical, LucideDownload, LucideFilter, LucideEdit2, LucideTrash2, LucideBook } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn, formatDate } from "@/lib/utils"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { SubjectFormModal } from "@/components/admin/modals/SubjectFormModal"

interface SubjectData {
  id: number | string
  name: string
  description: string
  createdAt: string
  questionCount?: number
  examCount?: number
}

export const AdminSubjects = () => {
  const [subjects, setSubjects] = useState<SubjectData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null)

  const fetchSubjects = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const res = await adminAPI.getSubjects({ limit: 100 })
      const subjectsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
      setSubjects(subjectsData)
    } catch (err: any) {
      console.error('Error fetching subjects:', err)
      setError(err.message || 'Failed to load subjects')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportCSV = () => {
    if (subjects.length === 0) {
      toast.error('No subjects to export')
      return
    }
    
    const headers = ['Name', 'Description', 'Questions', 'Exams', 'Created Date']
    const rows = subjects.map(s => [
      s.name,
      s.description || 'N/A',
      s.questionCount || 0,
      s.examCount || 0,
      formatDate(s.createdAt)
    ])
    
    const csv = [headers, ...rows].map(r => r.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `subjects-${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    link.parentNode?.removeChild(link)
    toast.success('Subjects exported successfully!')
  }

  const handleAddSubject = () => {
    setSelectedSubject(null)
    setShowModal(true)
  }

  const handleEditSubject = (subject: SubjectData) => {
    setSelectedSubject(subject)
    setShowModal(true)
  }

  const handleDeleteSubject = async (subjectId: number | string) => {
    if (!confirm('Are you sure you want to delete this subject? This will affect all associated questions and exams.')) return

    try {
      const id = typeof subjectId === 'string' ? parseInt(subjectId, 10) : subjectId
      const subject = subjects.find(s => s.id === id)
      
      await adminAPI.deleteSubject(id)
      
      // Log deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Subject',
        entityId: id,
        description: `Deleted subject: "${subject?.name}"`,
        status: 'Success',
      })
      
      toast.success('Subject deleted successfully')
      fetchSubjects()
    } catch (err: any) {
      console.error('Error deleting subject:', err)
      
      // Log failed deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Subject',
        entityId: typeof subjectId === 'string' ? parseInt(subjectId, 10) : subjectId,
        description: 'Failed to delete subject',
        status: 'Failed',
      })
      
      toast.error(err.response?.data?.message || 'Failed to delete subject')
    }
  }

  useEffect(() => {
    fetchSubjects()
  }, [])

  const filteredSubjects = subjects.filter(subject => 
    subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Subject Management</h1>
            <p className="text-muted-foreground mt-1">Create and organize exam subjects for your question bank and exams.</p>
          </div>
          <div className="flex gap-3">
             <Button variant="outline" onClick={handleExportCSV}><LucideDownload className="mr-2 h-4 w-4" /> Export CSV</Button>
             <Button onClick={handleAddSubject}><LucidePlus className="mr-2 h-4 w-4" /> Add Subject</Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading subjects...</p>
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
                    placeholder="Search subject name or description..." 
                    className="pl-10 h-11"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon"><LucideFilter className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">Subject Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>Exams</TableHead>
                    <TableHead>Added Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubjects.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {subjects.length === 0 ? 'No subjects yet. Create your first subject!' : 'No subjects match your search'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubjects.map((subject) => (
                      <TableRow key={subject.id} className="group">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold">
                              <LucideBook className="h-5 w-5" />
                            </div>
                            <span className="font-bold">{subject.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {subject.description || '-'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{subject.questionCount || 0} questions</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{subject.examCount || 0} exams</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(subject.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><LucideMoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditSubject(subject)}>
                                <LucideEdit2 className="h-3 w-3 mr-2" /> Edit Subject
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive cursor-pointer"
                                onClick={() => handleDeleteSubject(subject.id)}
                              >
                                <LucideTrash2 className="h-3 w-3 mr-2" /> Delete Subject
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

        <SubjectFormModal 
          open={showModal}
          onOpenChange={setShowModal}
          subject={selectedSubject}
          onSuccess={async (details) => {
            // Log the operation
            if (details) {
              await adminAPI.createLog({
                action: details.action,
                entityType: 'Subject',
                entityId: null,
                description: `${details.action} subject: "${details.name}"`,
                status: 'Success',
              })
            }
            fetchSubjects()
          }}
        />
      </div>
    </DashboardLayout>
  )
}
