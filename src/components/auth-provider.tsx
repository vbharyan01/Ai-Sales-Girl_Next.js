"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { getCurrentUser, checkRedirectResult, signOut } from '@/lib/firebase-auth'

interface AuthContextType {
  isAuthed: boolean
  isLoading: boolean
  user: any | null
  refreshAuthState: () => void
}

const AuthContext = createContext<AuthContextType>({
  isAuthed: false,
  isLoading: true,
  user: null,
  refreshAuthState: () => {}
})

export const useAuth = () => useContext(AuthContext)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthed, setIsAuthed] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("=== AUTH PROVIDER: Checking authentication ===")
        
        // First check for redirect results (in case popup failed and redirect was used)
        console.log("Checking for redirect results...")
        const redirectUser = await checkRedirectResult()
        if (redirectUser) {
          console.log("Found user from redirect result:", redirectUser)
          setIsAuthed(true)
          setUser(redirectUser)
          setIsLoading(false)
          return
        }
        
        const currentUser = getCurrentUser()
        console.log("Current Firebase user:", currentUser)
        
        const token = typeof window !== 'undefined' ? localStorage.getItem("auth_token") : null
        console.log("Stored auth token:", token ? "exists" : "none")
        
        // Don't auto-signout users on login page - let them choose to login or stay logged in
        
        if (currentUser || token) {
          console.log("User is authenticated, setting state...")
          setIsAuthed(true)
          setUser(currentUser)
        } else {
          console.log("User is not authenticated, clearing state...")
          setIsAuthed(false)
          setUser(null)
        }
      } catch (error) {
        console.error("Auth check error:", error)
        setIsAuthed(false)
        setUser(null)
      } finally {
        setIsLoading(false)
        console.log("=== AUTH PROVIDER: Authentication check completed ===")
      }
    }

    checkAuth()
  }, [])

  // Add a function to force refresh auth state
  const refreshAuthState = () => {
    console.log("=== AUTH PROVIDER: Force refreshing auth state ===")
    setIsLoading(true)
    
    setTimeout(() => {
      const currentUser = getCurrentUser()
      const token = typeof window !== 'undefined' ? localStorage.getItem("auth_token") : null
      
      if (currentUser || token) {
        setIsAuthed(true)
        setUser(currentUser)
      } else {
        setIsAuthed(false)
        setUser(null)
      }
      setIsLoading(false)
    }, 100)
  }

  // Expose refresh function in context
  const contextValue = {
    isAuthed,
    isLoading,
    user,
    refreshAuthState
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}
