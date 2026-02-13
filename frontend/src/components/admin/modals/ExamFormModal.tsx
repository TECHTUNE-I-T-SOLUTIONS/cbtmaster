import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { Checkbox } from "@/components/ui/checkbox"

interface ExamFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  exam?: any
  subjects: any[]
  questions: any[]
  onSuccess: (details?: { action: string; title: string; subject: string }) => void
}

export const ExamFormModal = ({ open, onOpenChange, exam, subjects, questions, onSuccess }: ExamFormModalProps) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    subjectId: 0,
    durationMinutes: 60,
    passPercentage: 50,
    startTime: "",
    endTime: "",
    questionIds: [] as number[],
  })
  const [isLoading, setIsLoading] = useState(false)
  const [filteredQuestions, setFilteredQuestions] = useState<any[]>([])

  // Helper function to get subject name
  const getSubjectName = (subjectId?: number) => {
    if (!subjectId) return 'Unknown'
    const subject = subjects.find(s => s.id === subjectId)
    return subject?.name || 'Unknown'
  }

  useEffect(() => {
    if (exam) {
      setFormData({
        title: exam.title || "",
        description: exam.description || "",
        subjectId: Number(exam.subjectId) || 0,
        durationMinutes: Number(exam.durationMinutes) || 60,
        passPercentage: Number(exam.passPercentage) || 50,
        startTime: exam.startTime ? exam.startTime.substring(0, 16) : "",
        endTime: exam.endTime ? exam.endTime.substring(0, 16) : "",
        questionIds: exam.questionIds || [],
      })
    } else {
      setFormData({
        title: "",
        description: "",
        subjectId: 0,
        durationMinutes: 60,
        passPercentage: 50,
        startTime: "",
        endTime: "",
        questionIds: [],
      })
    }
  }, [exam, open])

  useEffect(() => {
    if (formData.subjectId > 0) {
      const selectedSubjectId = Number(formData.subjectId)
      const selectedSubject = subjects.find(s => Number(s.id) === selectedSubjectId)
      
      const filtered = questions.filter(q => {
        const qSubjectId = Number(q.subjectId)
        const qSubject = q.subject || (q.subjectId ? String(q.subjectId) : '')
        
        const idMatch = qSubjectId === selectedSubjectId
        const nameMatch = selectedSubject && qSubject && qSubject.toLowerCase() === selectedSubject.name.toLowerCase()
        return idMatch || nameMatch
      })
      setFilteredQuestions(filtered)
    } else {
      setFilteredQuestions(questions)
    }
  }, [formData.subjectId])

  const handleChange = (field: string, value: any) => {
    // Ensure numeric fields don't become NaN
    if (field === "durationMinutes" || field === "passPercentage" || field === "subjectId") {
      const numValue = parseInt(value) || 0
      setFormData(prev => ({ ...prev, [field]: numValue }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  const toggleQuestion = (questionId: number) => {
    setFormData(prev => ({
      ...prev,
      questionIds: prev.questionIds.includes(questionId)
        ? prev.questionIds.filter(id => id !== questionId)
        : [...prev.questionIds, questionId],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      toast.error("Exam title is required")
      return
    }

    if (formData.questionIds.length === 0) {
      toast.error("At least one question must be selected")
      return
    }

    if (!formData.startTime || !formData.endTime) {
      toast.error("Start and end times are required")
      return
    }

    if (new Date(formData.startTime) >= new Date(formData.endTime)) {
      toast.error("End time must be after start time")
      return
    }

    try {
      setIsLoading(true)
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        subjectId: Number(formData.subjectId) || null,
        durationMinutes: Number(formData.durationMinutes) || 60,
        passPercentage: Number(formData.passPercentage) || 50,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
        questionIds: formData.questionIds.map(id => Number(id)),
      }
      
      console.log('📤 Sending exam payload:', payload)

      const subject = subjects.find(s => Number(s.id) === Number(formData.subjectId))

      if (exam?.id) {
        await adminAPI.updateExam(exam.id, payload)
        toast.success("Exam updated successfully")
        onSuccess({
          action: 'UPDATE',
          title: formData.title,
          subject: subject?.name || 'Unknown'
        })
      } else {
        await adminAPI.createExam(payload)
        toast.success("Exam created successfully")
        onSuccess({
          action: 'CREATE',
          title: formData.title,
          subject: subject?.name || 'Unknown'
        })
      }

      onOpenChange(false)
    } catch (err: any) {
      console.error("Error saving exam:", err)
      toast.error(err.response?.data?.message || "Failed to save exam")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{exam?.id ? "Edit Exam" : "Create New Exam"}</DialogTitle>
          <DialogDescription>
            {exam?.id ? "Update exam details and questions" : "Configure a new examination"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Exam Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="e.g., Mathematics 2024 Final Exam"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Exam description and instructions..."
              disabled={isLoading}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <select
                id="subject"
                value={formData.subjectId}
                onChange={(e) => handleChange("subjectId", e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md"
                disabled={isLoading}
              >
                <option value={0}>All Subjects</option>
                {subjects.map(subj => (
                  <option key={subj.id} value={subj.id}>{subj.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes) *</Label>
              <Input
                id="duration"
                type="number"
                value={formData.durationMinutes || ""}
                onChange={(e) => handleChange("durationMinutes", e.target.value)}
                min={1}
                max={480}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="passPercentage">Pass Mark (%) *</Label>
              <Input
                id="passPercentage"
                type="number"
                value={formData.passPercentage || ""}
                onChange={(e) => handleChange("passPercentage", e.target.value)}
                min={0}
                max={100}
                disabled={isLoading}
              />
            </div>
              {/* /> */}
            {/* </div> */}

            <div className="space-y-2">
              <Label htmlFor="totalQuestions">Total Questions</Label>
              <Input
                id="totalQuestions"
                type="number"
                value={formData.questionIds.length}
                disabled
                className="bg-muted"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time *</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => handleChange("startTime", e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">End Time *</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => handleChange("endTime", e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Select Questions ({formData.questionIds.length} selected) *</Label>
            <div className="border rounded-lg p-3 max-h-[300px] overflow-y-auto space-y-2">
              {questions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No questions available. Create questions first.
                </p>
              ) : filteredQuestions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No questions available for the selected subject. Try selecting "All Subjects" filter.
                </p>
              ) : (
                filteredQuestions.map(q => (
                  <div key={q.id} className="flex items-start gap-2 p-2 hover:bg-muted/50 rounded border-l-2 border-transparent hover:border-primary transition-colors">
                    <Checkbox
                      id={`q-${q.id}`}
                      checked={formData.questionIds.includes(q.id)}
                      onCheckedChange={() => toggleQuestion(q.id)}
                      disabled={isLoading}
                      className="mt-1"
                    />
                    <label
                      htmlFor={`q-${q.id}`}
                      className="text-sm cursor-pointer flex-1 flex flex-col gap-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex-1 leading-tight">{q.text || q.questionText || 'Untitled'}</span>
                        <span className="text-xs bg-muted px-2 py-1 rounded whitespace-nowrap">
                          {q.options?.length || 0} opts
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Subject: {q.subject || getSubjectName(q.subjectId)}
                      </span>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || filteredQuestions.length === 0}>
              {isLoading ? "Saving..." : exam?.id ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
