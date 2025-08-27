"use client"

import { useState, useEffect } from "react"
import { api } from "../services/auth"
import toast from "react-hot-toast"

export const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get(url, options)
      setData(response.data)
    } catch (err) {
      setError(err.response?.data?.message || err.message || "An error occurred")
      toast.error(err.response?.data?.message || "Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (url) {
      fetchData()
    }
  }, [url])

  const refetch = () => {
    fetchData()
  }

  return { data, loading, error, refetch }
}

export const usePost = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const post = async (url, data, options = {}) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.post(url, data, options)
      toast.success("Operation completed successfully")
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "An error occurred"
      setError(errorMessage)
      toast.error(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { post, loading, error }
}

export const usePut = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const put = async (url, data, options = {}) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.put(url, data, options)
      toast.success("Updated successfully")
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "An error occurred"
      setError(errorMessage)
      toast.error(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { put, loading, error }
}

export const useDelete = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const deleteItem = async (url, options = {}) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.delete(url, options)
      toast.success("Deleted successfully")
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "An error occurred"
      setError(errorMessage)
      toast.error(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { deleteItem, loading, error }
}
