import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  }

  return <Loader2 className={cn("animate-spin text-primary", sizeClasses[size], className)} />
}

interface LoadingStateProps {
  message?: string
  size?: "sm" | "md" | "lg"
  className?: string
}

export function LoadingState({ message = "Loading...", size = "md", className }: LoadingStateProps) {
  return (
    <div className={cn("flex items-center justify-center space-x-2 text-muted-foreground", className)}>
      <LoadingSpinner size={size} />
      <span className="text-sm font-medium">{message}</span>
    </div>
  )
}

export function PageLoadingState() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <LoadingState message="Loading application..." size="lg" />
    </div>
  )
}
