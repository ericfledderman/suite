import { createContext, useContext, useEffect, useState } from 'react'
import { getSupabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [clientState] = useState(() => {
    try {
      return { client: getSupabase(), error: null }
    } catch (error) {
      return { client: null, error }
    }
  })
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(Boolean(clientState.client))

  useEffect(() => {
    const client = clientState.client
    if (!client) return undefined

    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [clientState.client])

  return <AuthContext.Provider value={{
    client: clientState.client,
    configError: clientState.error,
    session,
    user: session?.user ?? null,
    loading,
    signOut: () => clientState.client?.auth.signOut(),
  }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider.')
  return value
}
