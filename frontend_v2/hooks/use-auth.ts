"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api"

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterCredentials {
  email: string
  password: string
}

interface User {
  id: number
  email: string
  created_at: string
  email_verified_at: string | null
  is_active: boolean
}

interface LoginResponse {
  access_token: string
  token_type: string
}

export function useAuth() {
  const queryClient = useQueryClient()

  const login = useMutation<LoginResponse, Error, LoginCredentials>({
    mutationFn: async (credentials) => {
      const response = await api.post("/auth/login", credentials)
      if (typeof window !== "undefined") {
        localStorage.setItem("access_token", response.data.access_token)
      }
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] })
      queryClient.invalidateQueries({ queryKey: ["quota"] })
    },
  })

  const register = useMutation<User, Error, RegisterCredentials>({
    mutationFn: async (credentials) => {
      const response = await api.post("/auth/register", credentials)
      return response.data
    },
  })

  const forgotPassword = useMutation<{ message: string }, Error, { email: string }>({
    mutationFn: async ({ email }) => {
      const response = await api.post("/auth/forgot", { email })
      return response.data
    },
  })

  const resetPassword = useMutation<{ message: string }, Error, { token: string; new_password: string }>({
    mutationFn: async ({ token, new_password }) => {
      const response = await api.post("/auth/reset", { token, new_password })
      return response.data
    },
  })

  const changePassword = useMutation<{ message: string }, Error, { current_password: string; new_password: string }>({
    mutationFn: async ({ current_password, new_password }) => {
      const response = await api.post("/auth/change-password", { current_password, new_password })
      return response.data
    },
  })

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token")
    }
    queryClient.clear()
  }

  const user = useQuery<User>({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await api.get("/profile/me")
      return response.data
    },
    enabled: typeof window !== "undefined" && !!localStorage.getItem("access_token"),
  })

  const updateProfile = useMutation<User, Error, { email?: string }>({
    mutationFn: async (data) => {
      const response = await api.patch("/profile/me", data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] })
    },
  })

  return {
    login,
    register,
    forgotPassword,
    resetPassword,
    changePassword,
    logout,
    user,
    updateProfile,
    isAuthenticated: !!user.data,
    isLoading: user.isLoading,
  }
}
