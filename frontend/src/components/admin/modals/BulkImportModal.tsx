import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

import { toast } from "sonner"
import { adminAPI } from "@/services/api"
import { LucideUpload, LucideFile } from "lucide-react"

interface BulkImportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (details?: { action: string; fileName: string; count?: number }) => void
}

export const BulkImportModal = ({ open, onOpenChange, onSuccess }: BulkImportModalProps) => {
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleFile = (selectedFile: File) => {
    const validTypes = ["text/csv", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]
    const isValid = validTypes.some(type => selectedFile.type.includes(type)) || selectedFile.name.endsWith(".csv") || selectedFile.name.endsWith(".xlsx")

    if (!isValid) {
      toast.error("Please select a CSV or Excel file")
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB")
      return
    }

    setFile(selectedFile)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!file) {
      toast.error("Please select a file")
      return
    }

    try {
      setIsLoading(true)
      await adminAPI.bulkUploadQuestions(file)
      toast.success("Questions imported successfully!")
      onSuccess({ 
        action: 'BULK_IMPORT',
        fileName: file.name
      })
      onOpenChange(false)
      setFile(null)
    } catch (err: any) {
      console.error("Error uploading file:", err)
      toast.error(err.response?.data?.message || "Failed to import questions")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk Import Questions</DialogTitle>
          <DialogDescription>
            Upload a CSV or Excel file to import multiple questions at once
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
              dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileInput}
              disabled={isLoading}
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="flex flex-col items-center gap-2">
                <LucideUpload className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-semibold">Drag and drop your file here</p>
                  <p className="text-sm text-muted-foreground">or click to select</p>
                </div>
                <p className="text-xs text-muted-foreground">CSV or Excel files up to 5MB</p>
              </div>
            </label>
          </div>

          {file && (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <LucideFile className="h-4 w-4 text-green-600" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-900 truncate">{file.name}</p>
                <p className="text-xs text-green-700">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
          )}

          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 text-sm">
            <p className="font-semibold text-blue-900 mb-2">File Format:</p>
            <code className="text-xs text-blue-800 block mb-2 p-2 bg-white rounded">
              subjectId,question_text,option1,isCorrect1,option2,isCorrect2,...
            </code>
            <p className="text-xs text-blue-700">Example: 1,What is 2+2?,3,false,4,true,5,false</p>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                setFile(null)
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !file}>
              {isLoading ? "Uploading..." : "Import Questions"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
