import { DashboardLayout } from "@/components/shared/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { LucideGraduationCap, LucideCheckCircle2, LucideXCircle, LucideCalendar } from "lucide-react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn, formatDate } from "@/lib/utils"
import { useEffect, useState } from "react"
import { studentAPI } from "@/services/api"

interface Result {
  id: number
  examId: number
  examTitle?: string
  score: number
  grade?: string
  totalQuestions: number
  correctAnswers: number
  wrongAnswers: number
  completedAt: string
}

interface AnalyticsData {
  subject: string
  score: number
}

export const ResultsPage = () => {
  const [results, setResults] = useState<Result[]>([])
  const [performanceData, setPerformanceData] = useState<AnalyticsData[]>([])
  const [aggregateScore, setAggregateScore] = useState({ score: 0, total: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch results
        const resultsRes = await studentAPI.getResults({ limit: 100 })
        const resultsData = resultsRes.data || []

        // Fetch exams to join with results (to get exam titles)
        let examsData: any[] = []
        try {
          const examsRes = await studentAPI.getExams({ limit: 100 })
          examsData = examsRes.data || []
        } catch (e) {
          console.warn('Could not fetch exams for titles')
        }

        // Join results with exam data to get titles
        const enrichedResults = resultsData.map((r: Result) => ({
          ...r,
          examTitle: r.examTitle || examsData.find((e: any) => e.id === r.examId)?.title || 'Exam',
        }))

        setResults(enrichedResults)

        // Calculate aggregate score (only include results with totalQuestions > 0)
        const validResults = enrichedResults.filter((r: Result) => r.totalQuestions > 0)
        const totalScore = validResults.reduce((sum: number, r: Result) => sum + (r.score || 0), 0)
        const totalQuestions = validResults.reduce((sum: number, r: Result) => sum + (r.totalQuestions || 0), 0)
        setAggregateScore({ score: totalScore, total: totalQuestions })

        // Try to fetch analytics for chart
        try {
          const analyticsRes = await studentAPI.getAnalytics()
          const analyticsData = analyticsRes.data || []
          
          // Group by subject/exam
          const groupedData = analyticsData.reduce((acc: any, item: any) => {
            const existing = acc.find((d: any) => d.subject === item.examTitle)
            if (existing) {
              existing.score = (existing.score + item.isCorrect ? 1 : 0) / 2
            } else {
              acc.push({ subject: item.examTitle, score: item.isCorrect ? 100 : 0 })
            }
            return acc
          }, [])
          
          setPerformanceData(groupedData.length > 0 ? groupedData : validResults
            .map((r: Result) => ({
              subject: r.examTitle || 'Exam',
              score: Math.round((r.correctAnswers / r.totalQuestions) * 100)
            })) || [])
        } catch {
          // If analytics fails, use results data instead
          setPerformanceData(validResults
            .map((r: Result) => ({
              subject: r.examTitle || 'Exam',
              score: Math.round((r.correctAnswers / r.totalQuestions) * 100)
            })) || [])
        }
      } catch (err) {
        console.error('Error fetching results:', err)
        setError('Failed to load results')
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()
  }, [])

  const strongest = performanceData.length > 0 
    ? performanceData.reduce((max, item) => item.score > max.score ? item : max)
    : { subject: 'N/A', score: 0 }

  const weakest = performanceData.length > 0 
    ? performanceData.reduce((min, item) => item.score < min.score ? item : min)
    : { subject: 'N/A', score: 0 }

  return (
    <DashboardLayout role="student">
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Examination Results</h1>
            <p className="text-muted-foreground mt-1">Review your performance across all attempts.</p>
          </div>
          <Button variant="outline"><LucideCalendar className="mr-2 h-4 w-4" /> Last 30 Days</Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading results...</p>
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
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Chart */}
              <Card className="lg:col-span-2 border-none shadow-sm">
                <CardHeader>
                  <CardTitle>Subject Performance</CardTitle>
                  <CardDescription>Your scores across different subjects in the latest mock exams.</CardDescription>
                </CardHeader>
                <CardContent>
                  {performanceData.length === 0 ? (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      No performance data available
                    </div>
                  ) : (
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={performanceData}>
                          <XAxis 
                            dataKey="subject" 
                            stroke="#888888" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false} 
                          />
                          <YAxis 
                            stroke="#888888" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false} 
                            tickFormatter={(value) => `${value}%`}
                          />
                          <Bar 
                            dataKey="score" 
                            fill="var(--color-primary)" 
                            radius={[4, 4, 0, 0]} 
                            className="fill-primary"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Stat Overview */}
              <div className="space-y-6">
                <Card className="border-none shadow-sm bg-primary text-primary-foreground">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg opacity-80">Aggregate Score</CardTitle>
                    <div className="text-4xl font-extrabold">{aggregateScore.score} / {aggregateScore.total}</div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm opacity-70">
                      Overall performance: {aggregateScore.total > 0 ? Math.round((aggregateScore.score / aggregateScore.total) * 100) : 0}%
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Strengths & Weaknesses</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <LucideCheckCircle2 className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{strongest.subject}</span>
                      </div>
                      <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
                        {strongest.score.toFixed(0)}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <LucideXCircle className="h-4 w-4 text-destructive" />
                        <span className="text-sm">{weakest.subject}</span>
                      </div>
                      <Badge variant="outline" className="text-destructive bg-destructive/5 border-destructive/20">
                        {weakest.score.toFixed(0)}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* History Table */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle>Attempt History</CardTitle>
              </CardHeader>
              <CardContent>
                {results.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No exam results yet
                  </div>
                ) : (
                  <div className="space-y-4">
                    {results.map((result) => (
                      <div key={result.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/20">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center border">
                            <LucideGraduationCap className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-bold">{result.examTitle || 'Exam'}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(result.completedAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="font-bold">
                              {result.correctAnswers}/{result.totalQuestions}
                            </p>
                            <p className={cn(
                              "text-xs font-medium uppercase tracking-wider",
                              result.score >= 50 ? "text-green-500" : "text-destructive"
                            )}>
                              {result.score >= 50 ? "Passed" : "Failed"}
                            </p>
                          </div>
                          <Button variant="ghost" size="sm">Review</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
        </div>
    </DashboardLayout>
  )
}

