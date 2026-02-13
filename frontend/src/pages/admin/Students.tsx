import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { LucideSearch, LucideUserPlus, LucideMoreVertical, LucideMail, LucideDownload, LucideFilter, LucideEdit2, LucideTrash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn, formatDate } from "@/lib/utils"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { StudentFormModal } from "@/components/admin/modals/StudentFormModal"

interface StudentData {
  id: number | string
  email: string
  firstName: string
  lastName: string
  isActive: boolean
  createdAt: string
  examCount?: number
  avgScore?: number
}

export const AdminStudents = () => {
  const [students, setStudents] = useState<StudentData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null)

  const fetchStudents = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const res = await adminAPI.getStudents({ limit: 100 })
      const studentsData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
      setStudents(studentsData)
    } catch (err: any) {
      console.error('Error fetching students:', err)
      setError(err.message || 'Failed to load students')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportCSV = () => {
    if (students.length === 0) {
      toast.error('No students to export')
      return
    }
    
    const headers = ['Name', 'Email', 'Status', 'Joined Date', 'Exams', 'Avg Score']
    const rows = students.map(s => [
      `${s.firstName} ${s.lastName}`,
      s.email,
      s.isActive ? 'Active' : 'Inactive',
      formatDate(s.createdAt),
      s.examCount || 0,
      s.avgScore || 'N/A'
    ])
    
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `students-${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    link.parentNode?.removeChild(link)
    toast.success('Students exported successfully!')
  }

  const handleAddStudent = () => {
    setSelectedStudent(null)
    setShowModal(true)
  }

  const handleEditStudent = (student: StudentData) => {
    setSelectedStudent(student)
    setShowModal(true)
  }

  const handleDeleteStudent = async (studentId: number | string) => {
    if (!confirm('Are you sure you want to delete this student?')) return

    try {
      const id = typeof studentId === 'string' ? parseInt(studentId, 10) : studentId
      const student = students.find(s => s.id === id)
      
      await adminAPI.deleteStudent(id)
      
      // Log the deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Student',
        entityId: id,
        description: `Deleted student ${student?.firstName} ${student?.lastName} (${student?.email})`,
        status: 'Success',
      })
      
      toast.success('Student deleted successfully')
      fetchStudents()
    } catch (err: any) {
      console.error('Error deleting student:', err)
      
      // Log the failed deletion
      await adminAPI.createLog({
        action: 'DELETE',
        entityType: 'Student',
        entityId: typeof studentId === 'string' ? parseInt(studentId, 10) : studentId,
        description: `Failed to delete student`,
        status: 'Failed',
      })
      
      toast.error(err.response?.data?.message || 'Failed to delete student')
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const filteredStudents = students.filter(student => 
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Student Management</h1>
            <p className="text-muted-foreground mt-1">Manage enrollments, track performance, and proctor sessions.</p>
          </div>
          <div className="flex gap-3">
             <Button variant="outline" onClick={handleExportCSV}><LucideDownload className="mr-2 h-4 w-4" /> Export CSV</Button>
             <Button onClick={handleAddStudent}><LucideUserPlus className="mr-2 h-4 w-4" /> Add Student</Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading students...</p>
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
                    placeholder="Search name, email, or ID..." 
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
                    <TableHead className="w-[300px]">Student</TableHead>
                    <TableHead>Exams Taken</TableHead>
                    <TableHead>Avg. Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No students found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredStudents.map((student) => (
                      <TableRow key={student.id} className="group">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                              {student.firstName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold">{student.firstName} {student.lastName}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <LucideMail className="h-3 w-3" /> {student.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{student.examCount || 0}</TableCell>
                        <TableCell>
                          {student.avgScore !== undefined ? (
                            <span className={cn(
                              "font-bold",
                              student.avgScore > 75 ? "text-green-500" : 
                              student.avgScore < 50 ? "text-destructive" : "text-foreground"
                            )}>
                              {student.avgScore.toFixed(1)}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={student.isActive ? "default" : "secondary"}>
                            {student.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><LucideMoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Profile</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditStudent(student)}>
                                <LucideEdit2 className="h-3 w-3 mr-2" /> Edit Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>View Results</DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive cursor-pointer"
                                onClick={() => handleDeleteStudent(student.id)}
                              >
                                <LucideTrash2 className="h-3 w-3 mr-2" /> Delete Student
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

        <StudentFormModal
          open={showModal}
          onOpenChange={setShowModal}
          student={selectedStudent}
          onSuccess={async (details) => {
            // Log the operation
            if (details) {
              await adminAPI.createLog({
                action: details.action,
                entityType: 'Student',
                entityId: null,
                description: `${details.action} student ${details.firstName} ${details.lastName} (${details.email})`,
                status: 'Success',
              })
            }
            fetchStudents()
          }}
        />
        </div>
    </DashboardLayout>
  )
}

