import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { setUnauthorizedHandler, tokenStore } from '../api/client'

interface Auth {
  token: string | null
  expired: boolean
  signIn: (token: string) => void
  signOut: () => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState(tokenStore.get)
  const [expired, setExpired] = useState(false)

  const end = useCallback((wasExpired: boolean) => {
    tokenStore.clear()
    queryClient.clear()
    setExpired(wasExpired)
    setToken(null)
  }, [queryClient])

  useEffect(() => setUnauthorizedHandler(() => end(true)), [end])

  const value = useMemo<Auth>(() => ({
    token,
    expired,
    signIn: (next) => {
      tokenStore.set(next)
      setExpired(false)
      setToken(next)
    },
    signOut: () => end(false),
  }), [token, expired, end])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
