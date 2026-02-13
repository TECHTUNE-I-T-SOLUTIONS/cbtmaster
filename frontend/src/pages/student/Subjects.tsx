import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { LucideBookOpen, LucidePlay, LucideClock, LucideLayers } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import { studentAPI } from "@/services/api"

interface Subject {
  id: number
  name: string
  description?: string
  exams?: number
}

const COLORS = ["bg-black", "bg-red-500", "bg-yellow-500", "bg-green-500", "bg-blue-500", "bg-indigo-500", "bg-violet-500", "bg-pink-500", "bg-orange-500", "bg-lime-500", "bg-teal-500", "bg-cyan-500", "bg-fuchsia-800", "bg-purple-500", "bg-amber-500", "bg-green-500", "bg-pink-500", "bg-cyan-500"]

export const SubjectsPage = () => {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const response = await studentAPI.getSubjects()
        setSubjects(response.data || [])
      } catch (err) {
        console.error('Error fetching subjects:', err)
        setError('Failed to load subjects')
      } finally {
        setIsLoading(false)
      }
    }

    fetchSubjects()
  }, [])

  return (
    <DashboardLayout role="student">
      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Available Subjects</h1>
          <p className="text-muted-foreground mt-1">Select a subject to view available examinations and study materials.</p>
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
        ) : subjects.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-muted-foreground">No subjects available</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((subject, index) => (
              <Card key={subject.id} className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-all">
                <div className={`h-2 w-full ${COLORS[index % COLORS.length]}`} />
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`h-12 w-12 rounded-xl ${COLORS[index % COLORS.length]}/10 flex items-center justify-center text-primary mb-2`}>
                      <LucideBookOpen className={cn("h-6 w-6", COLORS[index % COLORS.length].replace('bg-', 'text-'))} />
                    </div>
                    <Badge variant="secondary">{subject.exams || 0} Exams</Badge>
                  </div>
                  <CardTitle className="text-xl mt-2">{subject.name}</CardTitle>
                  <CardDescription>{subject.description || "Comprehensive curriculum coverage for JAMB/WAEC."}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <LucideLayers className="h-4 w-4" /> {subject.exams || 0} Exams
                    </div>
                    <div className="flex items-center gap-1">
                      <LucideClock className="h-4 w-4" /> 120h Content
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/30 p-4">
                  <Button className="w-full" variant="outline" asChild>
                    <Link to={`/exams?subject=${subject.id}`}>
                      Explore Exams <LucidePlay className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
        </div>
    </DashboardLayout>
  )
}

