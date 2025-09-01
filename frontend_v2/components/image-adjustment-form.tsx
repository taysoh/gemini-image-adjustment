"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { UploadDropzone } from "./upload-dropzone"
import { useAdjustImage } from "@/hooks/use-image-adjustment"
import { useQuota } from "@/hooks/use-quota"
import { getErrorMessage } from "@/utils/error-handler"
import { Loader2, Download, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function ImageAdjustmentForm() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [instructions, setInstructions] = useState("")
  const [resultImage, setResultImage] = useState<string | null>(null)

  const { toast } = useToast()
  const adjustImage = useAdjustImage()
  const { data: quota, refetch: refetchQuota } = useQuota()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedFile) {
      toast({
        title: "No image selected",
        description: "Please select an image to adjust.",
        variant: "destructive",
      })
      return
    }

    if (!instructions.trim()) {
      toast({
        title: "No instructions provided",
        description: "Please describe how you'd like to adjust your image.",
        variant: "destructive",
      })
      return
    }

    try {
      const result = await adjustImage.mutateAsync({
        file: selectedFile,
        instructions: instructions.trim(),
      })

      setResultImage(result.resultDataUrl)
      refetchQuota()

      toast({
        title: "Image adjusted successfully!",
        description: "Your image has been processed. You can download it below.",
      })
    } catch (error: any) {
      toast({
        title: "Adjustment failed",
        description: getErrorMessage(error),
        variant: "destructive",
      })
    }
  }

  const handleDownload = () => {
    if (!resultImage) return

    const link = document.createElement("a")
    link.href = resultImage
    link.download = `adjusted-${selectedFile?.name || "image"}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleReset = () => {
    setSelectedFile(null)
    setInstructions("")
    setResultImage(null)
  }

  const isProcessing = adjustImage.isPending
  const canSubmit = selectedFile && instructions.trim() && !isProcessing

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Quota Display */}
      {quota && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Remaining Adjustments</p>
                <p className="text-2xl font-bold text-primary">
                  {quota.remaining === -1 ? "∞" : quota.remaining}
                  {quota.total !== -1 && ` / ${quota.total}`}
                </p>
              </div>
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
          </CardHeader>
          <CardContent>
            <UploadDropzone
              onFileSelect={setSelectedFile}
              selectedFile={selectedFile}
              onClear={() => setSelectedFile(null)}
              disabled={isProcessing}
            />
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Adjustment Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="instructions">Describe how you'd like to adjust your image</Label>
              <Textarea
                id="instructions"
                placeholder="e.g., Make the sky more blue, remove the person in the background, add a vintage filter, brighten the image..."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                disabled={isProcessing}
                rows={4}
                className="mt-2"
              />
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={!canSubmit} className="flex-1">
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Adjust Image
                  </>
                )}
              </Button>

              {(selectedFile || instructions || resultImage) && (
                <Button type="button" variant="outline" onClick={handleReset} disabled={isProcessing}>
                  Reset
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        {resultImage && (
          <Card>
            <CardHeader>
              <CardTitle>Adjusted Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <img
                  src={resultImage || "/placeholder.svg"}
                  alt="Adjusted image"
                  className="w-full h-auto rounded-lg border"
                />
              </div>

              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download Adjusted Image
              </Button>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  )
}
