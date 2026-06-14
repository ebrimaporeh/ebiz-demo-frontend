import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '@/api/auth.api'
import { usersApi } from '@/api/users.api'
import { STORAGE } from '@/constants'
import { clearTokens } from '@/api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const permissions = user?.platform_permissions ?? []

  const hasPermission = useCallback(
    (perm) => permissions.includes(perm),
    [permissions],
  )

  const login = useCallback(async (email, password) => {
    const tokens = await authApi.login(email, password)
    localStorage.setItem(STORAGE.ACCESS_TOKEN, tokens.access)
    localStorage.setItem(STORAGE.REFRESH_TOKEN, tokens.refresh)
    const me = await usersApi.me()
    setUser(me)
    return me
  }, [])

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  // Rehydrate session from stored tokens on boot
  useEffect(() => {
    const token = localStorage.getItem(STORAGE.ACCESS_TOKEN)
    if (!token) {
      setIsLoading(false)
      return
    }
    usersApi
      .me()
      .then((me) => setUser(me))
      .catch(() => {
        clearTokens()
      })
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, isLoading, permissions, hasPermission, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider')
  return ctx
}
