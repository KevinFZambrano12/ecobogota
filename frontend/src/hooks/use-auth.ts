import { useState, useCallback } from 'react'
import { api, type User } from '../lib/api'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true); setError(null)
    try {
      const { token, user: u } = await api.auth.login(email, password)
      sessionStorage.setItem('eco_token', token)
      setUser(u)
      return true
    } catch (e) {
      setError((e as Error).message)
      return false
    } finally { setLoading(false) }
  }, [])

  const register = useCallback(async (data: Parameters<typeof api.auth.register>[0]) => {
    setLoading(true); setError(null)
    try {
      const { token, user: u } = await api.auth.register(data)
      sessionStorage.setItem('eco_token', token)
      setUser(u)
      return true
    } catch (e) {
      setError((e as Error).message)
      return false
    } finally { setLoading(false) }
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('eco_token')
    setUser(null)
  }, [])

  return { user, setUser, loading, error, login, register, logout, isAuthenticated: !!user }
}
