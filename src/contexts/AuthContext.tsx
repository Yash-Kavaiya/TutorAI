'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  getIdTokenResult,
  type User as FirebaseUser,
} from 'firebase/auth'
import { clientAuth } from '@/lib/firebase/client'

export interface AuthUser {
  uid: string
  id: string   // alias for uid — matches server-side session shape
  email: string | null
  name: string | null
  image: string | null
  role: 'student' | 'tutor' | 'admin'
  emailVerified: boolean
}

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  signOut: () => Promise<void>
  getToken: () => Promise<string | null>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signOut: async () => {},
  getToken: async () => null,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(clientAuth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const tokenResult = await getIdTokenResult(firebaseUser)
        const role = (tokenResult.claims.role as 'student' | 'tutor' | 'admin') || 'student'
        setUser({
          uid:           firebaseUser.uid,
          id:            firebaseUser.uid,
          email:         firebaseUser.email,
          name:          firebaseUser.displayName,
          image:         firebaseUser.photoURL,
          role,
          emailVerified: firebaseUser.emailVerified,
        })
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const signOut = useCallback(async () => {
    await fetch('/api/auth/session', { method: 'DELETE' })
    await firebaseSignOut(clientAuth)
    setUser(null)
  }, [])

  const getToken = useCallback(async (): Promise<string | null> => {
    const current = clientAuth.currentUser
    if (!current) return null
    return current.getIdToken()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signOut, getToken }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
