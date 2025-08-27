"use client"

import { createContext, useState, useEffect } from "react"
import { authService } from "../services/auth"
import toast from "react-hot-toast"

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token")
      if (token) {
        try {
          const userData = await authService.verifyToken(token)
          setUser(userData)
        } catch (error) {
          localStorage.removeItem("token")
          localStorage.removeItem("refreshToken")
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password)
      localStorage.setItem("token", response.access)
      localStorage.setItem("refreshToken", response.refresh)

      const userData = await authService.verifyToken(response.access)
      setUser(userData)

      toast.success("Login successful!")
      return true
    } catch (error) {
      toast.error(error.message || "Login failed")
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("refreshToken")
    setUser(null)
    toast.success("Logged out successfully")
  }

  const refreshToken = async () => {
    try {
      const refresh = localStorage.getItem("refreshToken")
      if (!refresh) throw new Error("No refresh token")

      const response = await authService.refreshToken(refresh)
      localStorage.setItem("token", response.access)
      return response.access
    } catch (error) {
      logout()
      throw error
    }
  }

  const value = {
    user,
    login,
    logout,
    refreshToken,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export { AuthContext }
