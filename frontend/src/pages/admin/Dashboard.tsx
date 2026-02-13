import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { LucideUsers, LucideBookOpen, LucideClipboardList, LucidePlus, LucideSearch, LucideMoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { formatDate } from "@/lib/utils"

interface Student {
  id: number
  email: string
  firstName: string
  lastName: string
  isActive: boolean
  createdAt: string
}

interface ReportData {
  totalStudents?: number
  activeExams?: number
  totalQuestions?: number
}

export const AdminDashboard = () => {
  const [students, setStudents] = useState<Student[]>([])
  const [reportData, setReportData] = useState<ReportData>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  const handleExportReports = async () => {
    try {
      const res = await adminAPI.exportResults()
      // Create blob and download
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `exam-results-${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      toast.success('Reports exported successfully!')
    } catch (err: any) {
      console.error('Error exporting reports:', err)
      toast.error('Failed to export reports')
    }
  }

  const handleCreateExam = () => {
    navigate('/admin/exams')
    toast.info('Navigate to Exams page to create a new exam')
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch students
        const studentsRes = await adminAPI.getStudents({ limit: 10 })
        // console.log('📋 API Response - Students:', studentsRes)
        // console.log('📋 Students raw data:', studentsRes.data)
        
        // Ensure data is always an array
        const studentsData = Array.isArray(studentsRes.data) ? studentsRes.data : (studentsRes.data?.data || [])
        // console.log('✅ Processed students data:', studentsData)
        
        if (studentsData.length > 0) {
          // console.log('📅 First student createdAt:', {
          //   value: studentsData[0].createdAt,
          //   type: typeof studentsData[0].createdAt,
          //   raw: JSON.stringify(studentsData[0])
          // })
        }
        
        setStudents(studentsData)

        // Fetch reports/analytics
        try {
          const reportsRes = await adminAPI.getReports()
          // console.log('📊 API Response - Reports:', reportsRes)
          const reportsData = reportsRes.data || {}
          setReportData(reportsData)
        } catch {
          // If reports fail, just continue with defaults
        }
      } catch (err: any) {
        console.error('Error fetching admin data:', err)
        setError(err.message || 'Failed to load admin data')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const stats = [
    { 
      title: "Total Students", 
      value: reportData.totalStudents?.toString() || students.length.toString(), 
      icon: LucideUsers, 
      color: "text-blue-500" 
    },
    { 
      title: "Active Exams", 
      value: reportData.activeExams?.toString() || "0", 
      icon: LucideClipboardList, 
      color: "text-green-500" 
    },
    { 
      title: "Questions Bank", 
      value: reportData.totalQuestions ? (reportData.totalQuestions / 1000).toFixed(1) + "k" : "0", 
      icon: LucideBookOpen, 
      color: "text-primary" 
    },
  ]

  const filteredStudents = students.filter(student => 
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
            <p className="text-muted-foreground mt-1">Manage your institution and examinations.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExportReports}>Export Reports</Button>
            <Button onClick={handleCreateExam}><LucidePlus className="mr-2 h-4 w-4" /> New Exam</Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading admin data...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-destructive">{error}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stats.map((stat, i) => (
                <Card key={i} className="border-none shadow-sm">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-full bg-muted flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle>Recent Students</CardTitle>
                    <CardDescription>A list of recently registered students in your system.</CardDescription>
                  </div>
                  <div className="relative w-full md:w-64">
                    <LucideSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search students..." 
                      className="pl-9"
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
                      <TableHead>Student</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          No students found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStudents.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell>
                            <div className="font-medium">{student.firstName} {student.lastName}</div>
                            <div className="text-sm text-muted-foreground">{student.email}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={student.isActive ? "default" : "secondary"}>
                              {student.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(student.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon"><LucideMoreVertical className="h-4 w-4" /></Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}      </div>
    </DashboardLayout>
  )
}