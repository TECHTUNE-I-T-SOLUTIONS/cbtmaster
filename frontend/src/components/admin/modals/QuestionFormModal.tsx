import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { LucidePlus, LucideTrash2 } from "lucide-react"

interface QuestionOption {
  text: string
  isCorrect: boolean
}

interface QuestionFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  question?: any
  subjects: any[]
  onSuccess: (details?: { action: string; text: string; subject: string }) => void
}

export const QuestionFormModal = ({ open, onOpenChange, question, subjects, onSuccess }: QuestionFormModalProps) => {
  const [formData, setFormData] = useState({
    subjectId: 0,
    text: "",
    options: [
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
    ],
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (question) {
      setFormData({
        subjectId: question.subjectId || 0,
        text: question.text || "",
        options: question.options || [
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
        ],
      })
    } else {
      setFormData({
        subjectId: subjects.length > 0 ? subjects[0].id : 0,
        text: "",
        options: [
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
        ],
      })
    }
  }, [question, open, subjects])

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleOptionChange = (index: number, field: string, value: any) => {
    const newOptions = [...formData.options]
    newOptions[index] = { ...newOptions[index], [field]: value }
    setFormData(prev => ({ ...prev, options: newOptions }))
  }

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { text: "", isCorrect: false }],
    }))
  }

  const removeOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData(prev => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index),
      }))
    } else {
      toast.error("At least 2 options required")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.text.trim()) {
      toast.error("Question text is required")
      return
    }

    if (formData.options.length < 2) {
      toast.error("At least 2 options are required")
      return
    }

    if (!formData.options.some(opt => opt.isCorrect)) {
      toast.error("At least one option must be marked as correct")
      return
    }

    if (formData.options.some(opt => !opt.text.trim())) {
      toast.error("All options must have text")
      return
    }

    try {
      setIsLoading(true)
      const payload = {
        subjectId: formData.subjectId,
        text: formData.text,
        options: formData.options,
      }

      const subject = subjects.find(s => s.id === formData.subjectId)

      if (question?.id) {
        await adminAPI.updateQuestion(question.id, payload)
        toast.success("Question updated successfully")
        onSuccess({ 
          action: 'UPDATE', 
          text: formData.text, 
          subject: subject?.name || 'Unknown' 
        })
      } else {
        await adminAPI.createQuestion(payload)
        toast.success("Question created successfully")
        onSuccess({ 
          action: 'CREATE', 
          text: formData.text, 
          subject: subject?.name || 'Unknown' 
        })
      }

      onOpenChange(false)
    } catch (err: any) {
      console.error("Error saving question:", err)
      toast.error(err.response?.data?.message || "Failed to save question")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{question?.id ? "Edit Question" : "Add New Question"}</DialogTitle>
          <DialogDescription>
            {question?.id ? "Update question details" : "Create a new exam question with options"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <select
              id="subject"
              value={formData.subjectId}
              onChange={(e) => handleChange("subjectId", parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-input rounded-md"
              disabled={isLoading}
            >
              <option value={0}>Select a subject</option>
              {subjects.map(subj => (
                <option key={subj.id} value={subj.id}>{subj.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="text">Question Text *</Label>
            <Textarea
              id="text"
              value={formData.text}
              onChange={(e) => handleChange("text", e.target.value)}
              placeholder="Enter the question text..."
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label>Options (At least one must be correct) *</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addOption}
                disabled={isLoading || formData.options.length > 6}
              >
                <LucidePlus className="h-4 w-4 mr-1" /> Add Option
              </Button>
            </div>

            {formData.options.map((option, index) => (
              <div key={index} className="flex gap-2 items-end p-3 border rounded-lg bg-muted/30">
                <div className="flex-1 space-y-2">
                  <Input
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, "text", e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    disabled={isLoading}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="flex items-center gap-2 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={option.isCorrect}
                      onChange={(e) => handleOptionChange(index, "isCorrect", e.target.checked)}
                      disabled={isLoading}
                      className="rounded"
                    />
                    Correct
                  </Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => removeOption(index)}
                    disabled={isLoading || formData.options.length <= 2}
                    className="text-destructive hover:text-destructive"
                  >
                    <LucideTrash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : question?.id ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
