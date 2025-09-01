"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { WifiOff, RefreshCw, AlertTriangle } from "lucide-react"

interface NetworkErrorProps {
  onRetry?: () => void
  title?: string
  description?: string
  showRetry?: boolean
}

export function NetworkError({
  onRetry,
  title = "Connection Error",
  description = "Unable to connect to the server. Please check your internet connection and try again.",
  showRetry = true,
}: NetworkErrorProps) {
  const [isRetrying, setIsRetrying] = useState(false)

  const handleRetry = async () => {
    if (!onRetry) return

    setIsRetrying(true)
    try {
      await onRetry()
    } finally {
      setIsRetrying(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 rounded-full bg-destructive/10">
          <WifiOff className="h-6 w-6 text-destructive" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Network Issue</AlertTitle>
          <AlertDescription>
            Please check your internet connection and try again. If the problem persists, the server may be temporarily
            unavailable.
          </AlertDescription>
        </Alert>

        {showRetry && (
          <Button onClick={handleRetry} disabled={isRetrying} className="w-full">
            {isRetrying ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Retrying...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

export function useNetworkError() {
  const [networkError, setNetworkError] = useState<string | null>(null)

  const handleNetworkError = (error: any) => {
    if (!navigator.onLine) {
      setNetworkError("You appear to be offline. Please check your internet connection.")
    } else if (error.code === "NETWORK_ERROR" || !error.response) {
      setNetworkError("Unable to connect to the server. Please try again.")
    } else {
      setNetworkError(null)
    }
  }

  const clearNetworkError = () => setNetworkError(null)

  return { networkError, handleNetworkError, clearNetworkError }
}
