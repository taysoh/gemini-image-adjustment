import { useMutation } from "@tanstack/react-query"
import { api } from "@/lib/api"

interface AdjustImageParams {
  file: File
  instructions: string
}

interface AdjustImageResponse {
  resultDataUrl: string
}

export function useAdjustImage() {
  return useMutation<AdjustImageResponse, Error, AdjustImageParams>({
    mutationFn: async ({ file, instructions }) => {
      const formData = new FormData()
      formData.append("image", file)
      formData.append("instructions", instructions)

      const response = await api.post("/images/adjust", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      return response.data
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || "An error occurred"
      throw new Error(message)
    },
  })
}
