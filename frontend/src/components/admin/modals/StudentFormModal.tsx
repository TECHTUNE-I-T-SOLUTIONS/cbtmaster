import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { adminAPI } from "@/services/api"

interface StudentFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  student?: any
  onSuccess: (details?: { action: string; firstName: string; lastName: string; email: string }) => void
}

export const StudentFormModal = ({ open, onOpenChange, student, onSuccess }: StudentFormModalProps) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (student) {
      setFormData({
        firstName: student.firstName || "",
        lastName: student.lastName || "",
        email: student.email || "",
        phoneNumber: student.phoneNumber || "",
      })
    } else {
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
      })
    }
  }, [student, open])

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.email || !formData.firstName) {
      toast.error("Email and first name are required")
      return
    }

    try {
      setIsLoading(true)
      
      if (student?.id) {
        // Update existing student
        await adminAPI.updateStudent(student.id, {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phoneNumber: formData.phoneNumber,
        })
        toast.success("Student updated successfully")
        onSuccess({ 
          action: 'UPDATE', 
          firstName: formData.firstName, 
          lastName: formData.lastName, 
          email: formData.email 
        })
      } else {
        // Create new student (signup)
        await adminAPI.createStudent({
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phoneNumber: formData.phoneNumber,
          password: "DefaultPass@123", // Temporary password
        })
        toast.success("Student created successfully")
        onSuccess({ 
          action: 'CREATE', 
          firstName: formData.firstName, 
          lastName: formData.lastName, 
          email: formData.email 
        })
      }
      
      onOpenChange(false)
    } catch (err: any) {
      console.error("Error saving student:", err)
      toast.error(err.response?.data?.message || "Failed to save student")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{student?.id ? "Edit Student" : "Add New Student"}</DialogTitle>
          <DialogDescription>
            {student?.id ? "Update student information" : "Create a new student account"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                placeholder="John"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                placeholder="Doe"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="john@student.com"
              disabled={isLoading || !!student?.id}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => handleChange("phoneNumber", e.target.value)}
              placeholder="+234 800 0000 000"
              disabled={isLoading}
            />
          </div>

          {!student?.id && (
            <div className="bg-blue-50 p-3 rounded text-sm text-blue-700">
              <p>Default password: <code className="font-mono font-bold">DefaultPass@123</code></p>
              <p className="mt-1">Student should change this on first login.</p>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : student?.id ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
