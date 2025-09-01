export function getErrorMessage(error: any): string {
  const status = error.response?.status
  const detail = error.response?.data?.detail

  switch (status) {
    case 422:
      return detail || "Invalid request. Please check your input."
    case 403:
      return detail || "Access denied. Please check your permissions."
    case 429:
      return "Too many requests. Please wait a moment and try again."
    case 401:
      return "Please log in to continue."
    case 500:
      return "Server error. Please try again later."
    default:
      return detail || "An unexpected error occurred."
  }
}
