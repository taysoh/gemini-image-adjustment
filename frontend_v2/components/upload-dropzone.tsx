"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, X, ImageIcon } from "lucide-react"

interface UploadDropzoneProps {
  onFileSelect: (file: File) => void
  selectedFile?: File | null
  onClear?: () => void
  disabled?: boolean
}

const ACCEPTED_IMAGE_TYPES = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/gif": [".gif"],
  "image/webp": [".webp"],
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export function UploadDropzone({ onFileSelect, selectedFile, onClear, disabled }: UploadDropzoneProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null)

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0]
        if (rejection.file.size > MAX_FILE_SIZE) {
          setError("File size exceeds 10MB limit")
        } else {
          setError("Invalid file type. Please upload an image (PNG, JPG, GIF, or WEBP).")
        }
        return
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        onFileSelect(file)

        // Create preview
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
      }
    },
    [onFileSelect],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_IMAGE_TYPES,
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
    disabled,
  })

  const handleClear = () => {
    setPreview(null)
    setError(null)
    onClear?.()
  }

  if (selectedFile && preview) {
    return (
      <Card className="p-4">
        <div className="relative">
          <img
            src={preview || "/placeholder.svg"}
            alt="Selected image"
            className="w-full h-64 object-contain rounded-lg bg-muted"
          />
          {!disabled && (
            <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={handleClear}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="mt-2 text-sm text-muted-foreground">
          <p className="font-medium">{selectedFile.name}</p>
          <p>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
        </div>
      </Card>
    )
  }

  return (
    <div>
      <Card
        {...getRootProps()}
        className={`p-8 border-2 border-dashed cursor-pointer transition-colors ${
          isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 rounded-full bg-primary/10">
            {isDragActive ? (
              <Upload className="h-8 w-8 text-primary" />
            ) : (
              <ImageIcon className="h-8 w-8 text-primary" />
            )}
          </div>
          <div>
            <p className="text-lg font-medium">{isDragActive ? "Drop your image here" : "Upload an image"}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Drag and drop or click to select • PNG, JPG, GIF, WEBP • Max 10MB
            </p>
          </div>
        </div>
      </Card>
      {error && <p className="text-destructive text-sm mt-2 font-medium">{error}</p>}
    </div>
  )
}
