import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"

interface SubjectFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subject?: any
  onSuccess: (details?: { action: string; name: string }) => void
}

export const SubjectFormModal = ({ open, onOpenChange, subject, onSuccess }: SubjectFormModalProps) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (subject) {
      setFormData({
        name: subject.name || "",
        description: subject.description || "",
      })
    } else {
      setFormData({
        name: "",
        description: "",
      })
    }
  }, [subject, open])

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error("Subject name is required")
      return
    }

    try {
      setIsLoading(true)

      if (subject?.id) {
        await adminAPI.updateSubject(subject.id, formData)
        toast.success("Subject updated successfully")
        onSuccess({
          action: 'UPDATE',
          name: formData.name
        })
      } else {
        await adminAPI.createSubject(formData)
        toast.success("Subject created successfully")
        onSuccess({
          action: 'CREATE',
          name: formData.name
        })
      }

      onOpenChange(false)
    } catch (err: any) {
      console.error("Error saving subject:", err)
      toast.error(err.response?.data?.message || "Failed to save subject")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{subject?.id ? "Edit Subject" : "Add New Subject"}</DialogTitle>
          <DialogDescription>
            {subject?.id ? "Update subject information" : "Create a new subject"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Subject Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="e.g., Mathematics, Physics, Chemistry"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Subject description and details..."
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : subject?.id ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
