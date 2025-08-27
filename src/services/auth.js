import axios from "axios"

const API_BASE_URL = "http://127.0.0.1:8000/api"

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// 🔹 Request interceptor → har safar tokenni headerga qo'shadi
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 🔹 Response interceptor → 401 chiqsa tokenni yangilaydi
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem("refreshToken")
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          })

          localStorage.setItem("accessToken", response.data.access)
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`

          return api(originalRequest)
        }
      } catch (refreshError) {
        localStorage.removeItem("accessToken")
        localStorage.removeItem("refreshToken")
        window.location.href = "/login"
      }
    }

    return Promise.reject(error)
  }
)

export const authService = {
  // 🔹 Login qilish
  async login(username, password) {
    try {
      const response = await api.post("/auth/token/", { username, password })

      localStorage.setItem("accessToken", response.data.access)
      localStorage.setItem("refreshToken", response.data.refresh)

      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.detail || "Login failed")
    }
  },

  // 🔹 Refresh token
  async refreshToken(refresh) {
    try {
      const response = await api.post("/auth/token/refresh/", { refresh })
      localStorage.setItem("accessToken", response.data.access)
      return response.data
    } catch (error) {
      throw new Error("Token refresh failed")
    }
  },

  // 🔹 Tokenni verify qilish + userni olish
  async verifyToken(token) {
    try {
      await api.post("/auth/token/verify/", { token })
      const userResponse = await api.get("/accounts/profile/")
      return userResponse.data
    } catch (error) {
      throw new Error("Token verification failed")
    }
  },

  // 🔹 Logout
  logout() {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    window.location.href = "/login"
  },
}

export { api }
