import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"

interface QuotaResponse {
  remaining: number
  total: number
}

export function useQuota() {
  return useQuery<QuotaResponse>({
    queryKey: ["quota"],
    queryFn: async () => {
      const response = await api.get("/images/quota")
      return response.data
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })
}
