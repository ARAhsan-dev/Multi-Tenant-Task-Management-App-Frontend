import { createContext, useState, useEffect, useCallback } from 'react'
import { jwtDecode } from 'jwt-decode'
import { authAPI, usersAPI, tenantsAPI } from '@/api'
import { STORAGE_KEYS } from '@/constants'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [tenant,  setTenant]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  // ─── Decode JWT ──────────────────────────────────────
  const decodeToken = useCallback((token) => {
    try {
      const decoded = jwtDecode(token)
      // Check expiry
      if (decoded.exp * 1000 < Date.now()) return null
      return {
        userId:   parseInt(decoded.sub),
        tenantId: decoded.tenant_id,
      }
    } catch {
      return null
    }
  }, [])

  // ─── Load user + tenant from API ─────────────────────
  const loadUserData = useCallback(async (decoded) => {
    try {
      const [userRes, tenantRes] = await Promise.all([
        usersAPI.get(decoded.userId),
        tenantsAPI.get(decoded.tenantId),
      ])
      const userData   = userRes.data
      const tenantData = tenantRes.data

      setUser(userData)
      setTenant(tenantData)
      localStorage.setItem(STORAGE_KEYS.user,   JSON.stringify(userData))
      localStorage.setItem(STORAGE_KEYS.tenant, JSON.stringify(tenantData))
      return true
    } catch {
      return false
    }
  }, [])

  // ─── Clear all auth state ─────────────────────────────
  const clearAuth = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.token)
    localStorage.removeItem(STORAGE_KEYS.user)
    localStorage.removeItem(STORAGE_KEYS.tenant)
    setUser(null)
    setTenant(null)
    setError(null)
  }, [])

  // ─── Init on mount ───────────────────────────────────
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem(STORAGE_KEYS.token)
      if (!token) {
        setLoading(false)
        return
      }

      const decoded = decodeToken(token)
      if (!decoded) {
        clearAuth()
        setLoading(false)
        return
      }

      // Try loading from localStorage first for instant load
      const cachedUser   = localStorage.getItem(STORAGE_KEYS.user)
      const cachedTenant = localStorage.getItem(STORAGE_KEYS.tenant)
      if (cachedUser && cachedTenant) {
        setUser(JSON.parse(cachedUser))
        setTenant(JSON.parse(cachedTenant))
      }

      // Then refresh from API in background
      const ok = await loadUserData(decoded)
      if (!ok) clearAuth()

      setLoading(false)
    }

    initAuth()
  }, [decodeToken, loadUserData, clearAuth])

  // ─── Login ───────────────────────────────────────────
  const login = useCallback(async (username, password) => {
    setError(null)
    setLoading(true)
    try {
      const res = await authAPI.login(username, password)
      const { access_token } = res.data
      localStorage.setItem(STORAGE_KEYS.token, access_token)

      const decoded = decodeToken(access_token)
      if (!decoded) throw new Error('Invalid token received')

      await loadUserData(decoded)
      return { success: true }
    } catch (err) {
      const message = err.cleanMessage || 'Invalid username or password'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [decodeToken, loadUserData])

  // ─── Register ────────────────────────────────────────
  const register = useCallback(async (payload) => {
    setError(null)
    setLoading(true)
    try {
      const res = await authAPI.register(payload)
      const { access_token, user_id, tenant_id } = res.data
      localStorage.setItem(STORAGE_KEYS.token, access_token)

      await loadUserData({ userId: user_id, tenantId: tenant_id })
      return { success: true }
    } catch (err) {
      const message = err.cleanMessage || 'Registration failed'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [loadUserData])

  // ─── Create Tenant ───────────────────────────────────
  const createTenant = useCallback(async (name) => {
    try {
      const res = await tenantsAPI.create({ name })
      return { success: true, tenant: res.data }
    } catch (err) {
      const message = err.cleanMessage || 'Failed to create organization'
      return { success: false, error: message }
    }
  }, [])

  // ─── Update user in state ────────────────────────────
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser)
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updatedUser))
  }, [])

  const value = {
    user,
    tenant,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    createTenant,
    logout: clearAuth,
    updateUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
