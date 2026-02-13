import { useExamStore } from "@/store/useExamStore"
import { useAntiCheat } from "@/hooks/useAntiCheat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { LucideChevronLeft, LucideChevronRight, LucideFlag, LucideSend, LucideClock, LucideMaximize } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { studentAPI } from "@/services/api"

export const ExamEngine = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    currentExam, startExam, timeLeft, setTimeLeft, isStarted, 
    currentQuestionIndex, answers, setAnswer, nextQuestion, 
    prevQuestion, goToQuestion, toggleFlag, finishExam 
  } = useExamStore()

  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Initialize Exam - Fetch from API
  useEffect(() => {
    // Don't reload if exam was just submitted
    if (isSubmitted) {
      return
    }

    const loadExam = async () => {
      if (!id) {
        setError("No exam ID provided")
        setIsLoading(false)
        return
      }

      if (isStarted && currentExam) {
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        setError(null)

        // Fetch exam data from backend
        const response = await studentAPI.startExam(parseInt(id))
        const examData = response.data

        if (!examData) {
          throw new Error("No exam data received")
        }

        // Transform backend response to Exam format
        const exam = {
          id: examData.sessionId || examData.examId?.toString() || id,
          title: examData.title || "Examination",
          duration: examData.durationMinutes || 60,
          questions: (examData.questions || []).map((q: any) => ({
            id: q.id?.toString() || `q-${q.questionId}`,
            text: q.text || q.questionText || `Question ${q.id}`,
            options: (q.options || q.questionOptions || []).map((opt: any, idx: number) => ({
              id: opt.id?.toString() || opt.optionId?.toString() || `opt-${idx}`,
              text: opt.text || opt.optionText || `Option ${String.fromCharCode(65 + idx)}`,
              displayLetter: String.fromCharCode(65 + idx), // A, B, C, D...
            })),
          })),
        }

        // Store session ID from backend
        const sid = examData.sessionId || examData.studentExamId || id
        setSessionId(sid)

        // Start exam with fetched data
        startExam(exam)
        setIsLoading(false)
      } catch (err: any) {
        console.error("Error loading exam:", err)
        const message = err.response?.data?.message || err.message || "Failed to load exam. Please try again."
        console.error('🔴 Backend Error Response:', {
          status: err.response?.status,
          statusText: err.response?.statusText,
          message: err.response?.data?.message,
          detail: err.response?.data?.detail,
          errors: err.response?.data?.errors,
          fullError: err.response?.data,
        })
        setError(message)
        setIsLoading(false)
        toast.error(message)
      }
    }

    loadExam()
  }, [id, isStarted, currentExam, isSubmitted, startExam])

  // Timer logic
  useEffect(() => {
    if (!isStarted || timeLeft <= 0) {
       if (timeLeft === 0 && isStarted) {
         handleAutoSubmit()
       }
       return
    }

    const timer = setInterval(() => {
      setTimeLeft(timeLeft - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [isStarted, timeLeft, setTimeLeft])

  const handleAutoSubmit = () => {
    toast.warning("Time is up! Submitting your answers automatically.")
    finishExam()
    navigate("/dashboard")
  }

  const { violations } = useAntiCheat(isStarted, () => {
    // Logic for violation (e.g. notify admin)
    console.log("Violation detected")
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading exam questions...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-2xl font-bold text-destructive">Failed to Load Exam</h2>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={() => navigate("/exams")}>Back to Exams</Button>
        </div>
      </div>
    )
  }

  if (!currentExam) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">No exam data available</p>
          <Button onClick={() => navigate("/exams")}>Back to Exams</Button>
        </div>
      </div>
    )
  }

  const currentQuestion = currentExam.questions[currentQuestionIndex]
  const progress = (Object.keys(answers).length / currentExam.questions.length) * 100

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleFinalSubmit = async () => {
    if (!sessionId) {
      toast.error("Session ID not found. Unable to submit exam.")
      return
    }

    try {
      setIsSubmitting(true)

      // Prepare answers data
      console.log('📤 Submitting exam:', {
        sessionId,
        totalAnswers: Object.keys(answers).length,
        answers: answers,
      })

      // Send answers to backend
      const response = await studentAPI.submitExam(parseInt(sessionId), answers)
      
      console.log('📥 Exam submission response:', response.data)

      // Mark as submitted BEFORE clearing exam state to prevent reload
      setIsSubmitted(true)

      // Clear exam state
      finishExam()
      setIsSubmitDialogOpen(false)
      
      toast.success("Exam submitted successfully! Redirecting to results...")
      
      // Navigate immediately without delay
      navigate("/results")
    } catch (err: any) {
      console.error("Error submitting exam:", err)
      const message = err.response?.data?.message || err.message || "Failed to submit exam. Please try again."
      console.error('🔴 Submission Error:', {
        status: err.response?.status,
        message: err.response?.data?.message,
        fullError: err.response?.data,
      })
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const key = e.key.toLowerCase()

    // Option selection: A, B, C, D
    if (['a', 'b', 'c', 'd'].includes(key)) {
      const letterIndex = key.charCodeAt(0) - 'a'.charCodeAt(0) // 0, 1, 2, 3
      if (letterIndex < currentQuestion.options.length) {
        setAnswer(currentQuestion.id, currentQuestion.options[letterIndex].id)
        toast.success(`Option ${key.toUpperCase()} selected`)
        e.preventDefault()
      }
    }

    // Submit: S key
    if (key === 's') {
      setIsSubmitDialogOpen(true)
      e.preventDefault()
    }

    // Next: N key
    if (key === 'n') {
      if (currentQuestionIndex < currentExam.questions.length - 1) {
        nextQuestion()
        toast.info("Moving to next question")
        e.preventDefault()
      } else {
        toast.info("Already at last question")
      }
    }

    // Previous: P key
    if (key === 'p') {
      if (currentQuestionIndex > 0) {
        prevQuestion()
        toast.info("Moving to previous question")
        e.preventDefault()
      } else {
        toast.info("Already at first question")
      }
    }
  }

  return (
    <div 
      className="min-h-screen bg-muted/30 flex flex-col overflow-hidden" 
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="main"
    >
      {/* Top Bar */}
      <header className="h-16 border-b bg-background flex items-center justify-between px-6 shrink-0 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase tracking-wider px-3 py-1">
            Proctored Session
          </Badge>
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-bold truncate max-w-[200px]">{currentExam.title}</h1>
        </div>

        <div className="flex items-center gap-6">
           <div className={cn(
             "flex items-center gap-2 font-mono text-xl font-bold px-4 py-1.5 rounded-lg border",
             timeLeft < 300 ? "text-destructive border-destructive/20 bg-destructive/5 animate-pulse" : "text-foreground bg-muted/50"
           )}>
              <LucideClock className="h-5 w-5" />
              {formatTime(timeLeft)}
           </div>
           
           <div className="flex items-center gap-2">
             <Button 
               variant="ghost" 
               size="icon" 
               onClick={() => {
                 const elem = document.documentElement;
                 
                 // Handle different browser APIs for fullscreen
                 const requestFullscreen = 
                   elem.requestFullscreen ||
                   (elem as any).webkitRequestFullscreen ||
                   (elem as any).mozRequestFullScreen ||
                   (elem as any).msRequestFullscreen;
                 
                 if (requestFullscreen) {
                   requestFullscreen.call(elem).catch((error: Error) => {
                     console.warn('⚠️ Fullscreen request failed:', error.message);
                     toast.info('Fullscreen not available. Exam will continue in window mode.');
                   });
                 } else {
                   toast.info('Fullscreen is not supported on this device/browser.');
                 }
               }}
               title="Enter fullscreen (optional)"
             >
               <LucideMaximize className="h-5 w-5" />
             </Button>
             <AlertDialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="destructive" 
                    className="shadow-lg shadow-destructive/20" 
                    title="Press S"
                    disabled={isSubmitting}
                  >
                    <LucideSend className="mr-2 h-4 w-4" /> Finish <kbd className="ml-2 text-xs">S</kbd>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You have {currentExam.questions.length - Object.keys(answers).length} unanswered questions. Once submitted, you cannot go back.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isSubmitting}>Review Answers</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleFinalSubmit} 
                      disabled={isSubmitting}
                      className="bg-destructive hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Exam'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
             </AlertDialog>
           </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-12">
           <div className="max-w-4xl mx-auto space-y-8">
              {/* Question Card */}
              <Card className="border-none shadow-xl">
                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">Question {currentQuestionIndex + 1} of {currentExam.questions.length}</p>
                      <CardTitle className="text-xl lg:text-2xl leading-relaxed mt-2">{currentQuestion.text}</CardTitle>
                    </div>
                    {currentQuestion.flagged && (
                      <Badge variant="destructive" className="animate-pulse">Flagged</Badge>
                    )}
                 </CardHeader>
                 <CardContent className="space-y-4">
                    {currentQuestion.options.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setAnswer(currentQuestion.id, option.id)}
                        title={`Press ${option.displayLetter || option.id.toUpperCase()} to select`}
                        className={cn(
                          "w-full text-left p-5 rounded-xl border-2 transition-all flex items-center gap-4 group justify-between",
                          answers[currentQuestion.id] === option.id 
                            ? "border-primary bg-primary/5 shadow-md" 
                            : "border-transparent bg-muted/30 hover:bg-muted/50 hover:border-muted-foreground/20"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0 transition-colors",
                            answers[currentQuestion.id] === option.id 
                              ? "bg-primary border-primary text-primary-foreground" 
                              : "bg-background border-muted-foreground/30 text-muted-foreground group-hover:border-primary/50"
                          )}>
                            {option.displayLetter || option.id.toUpperCase()}
                          </div>
                          <span className="text-lg font-medium">{option.text}</span>
                        </div>
                        <kbd className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground font-mono">
                          {option.displayLetter || option.id.toUpperCase()}
                        </kbd>
                      </button>
                    ))}
                 </CardContent>
                 <CardFooter className="flex items-center justify-between border-t p-6 mt-4">
                    <div className="flex items-center gap-3">
                      <Button variant="outline" onClick={() => toggleFlag(currentQuestion.id)}>
                        <LucideFlag className={cn("mr-2 h-4 w-4", currentQuestion.flagged && "fill-current")} />
                        {currentQuestion.flagged ? "Unflag" : "Flag Question"}
                      </Button>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button variant="ghost" onClick={prevQuestion} disabled={currentQuestionIndex === 0} title="Press P">
                        <LucideChevronLeft className="mr-2 h-4 w-4" /> Previous <kbd className="ml-2 text-xs">P</kbd>
                      </Button>
                      <Button onClick={nextQuestion} disabled={currentQuestionIndex === currentExam.questions.length - 1} title="Press N">
                        Next <LucideChevronRight className="ml-2 h-4 w-4" /> <kbd className="ml-2 text-xs">N</kbd>
                      </Button>
                    </div>
                 </CardFooter>
              </Card>

              {/* Progress Indicator */}
              <div className="space-y-2">
                 <div className="flex justify-between text-sm font-medium">
                    <span>Your Progress</span>
                    <span>{progress.toFixed(0)}% Completed</span>
                 </div>
                 <Progress value={progress} className="h-2" />
              </div>
           </div>
        </div>

        {/* Right Sidebar Navigator */}
        <aside className="w-[320px] bg-background border-l p-6 hidden xl:flex flex-col gap-6 shrink-0">
           <div className="space-y-1">
             <h3 className="font-bold">Question Navigator</h3>
             <p className="text-xs text-muted-foreground">Jump to any question quickly</p>
           </div>
           
           <div className="grid grid-cols-5 gap-2 overflow-y-auto pr-1 flex-1 content-start">
             {currentExam.questions.map((q, i) => {
               const isAnswered = answers[q.id]
               const isCurrent = currentQuestionIndex === i
               const isFlagged = q.flagged

               return (
                 <button
                   key={q.id}
                   onClick={() => goToQuestion(i)}
                   className={cn(
                     "h-10 w-full rounded-lg text-sm font-bold border-2 transition-all relative flex items-center justify-center",
                     isCurrent ? "border-primary text-primary ring-2 ring-primary/20" : "border-transparent",
                     isAnswered ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted-foreground/10",
                     isFlagged && !isAnswered && "border-destructive text-destructive bg-destructive/5"
                   )}
                 >
                   {i + 1}
                   {isFlagged && (
                     <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-destructive border-2 border-background" />
                   )}
                 </button>
               )
             })}
           </div>

           <div className="pt-6 border-t space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                 <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-primary" />
                    <span>Answered</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-muted" />
                    <span>Unanswered</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-destructive" />
                    <span>Flagged</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full border-2 border-primary" />
                    <span>Current</span>
                 </div>
              </div>
              <Separator />
              <div className="space-y-2">
                 <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Security Log</p>
                 <div className="text-xs space-y-1">
                    <p className="text-green-500 flex items-center gap-1">● Connection Stable</p>
                    <p className={cn(violations > 0 ? "text-destructive" : "text-muted-foreground")}>
                      ● {violations} Visibility Violations
                    </p>
                 </div>
              </div>
              <Separator />
              <div className="space-y-2">
                 <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Keyboard Shortcuts</p>
                 <div className="text-xs space-y-1 font-mono">
                    <p><kbd className="bg-muted px-1.5 py-0.5 rounded text-[10px]">A</kbd> - <kbd className="bg-muted px-1.5 py-0.5 rounded text-[10px]">D</kbd> Select option</p>
                    <p><kbd className="bg-muted px-1.5 py-0.5 rounded text-[10px]">N</kbd> Next question</p>
                    <p><kbd className="bg-muted px-1.5 py-0.5 rounded text-[10px]">P</kbd> Previous question</p>
                    <p><kbd className="bg-muted px-1.5 py-0.5 rounded text-[10px]">S</kbd> Submit exam</p>
                 </div>
              </div>
           </div>
        </aside>
      </div>
    </div>
  )
}
