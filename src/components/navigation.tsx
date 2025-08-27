"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { BarChart3, Settings } from 'lucide-react'
import { signOut } from '@/lib/firebase-auth'
import { useAuth } from './auth-provider'

export default function Navigation() {
  const pathname = usePathname()
  const { isAuthed } = useAuth()

  const logout = async () => { 
    try {
      console.log("=== NAVIGATION: Starting logout process ===")
      
      // Clear all authentication state first
      if (typeof window !== 'undefined') {
        localStorage.removeItem("auth_token")
        localStorage.removeItem("firebase_user")
        console.log("Local storage cleared")
      }
      
      // Then call Firebase signOut
      await signOut()
      console.log("Firebase signOut completed")
      
      // Force a small delay to ensure state is cleared
      await new Promise(resolve => setTimeout(resolve, 200))
      
      console.log("=== NAVIGATION: Logout completed, redirecting to login ===")
      
      // Use router.push instead of window.location.href for better state management
      window.location.href = "/login"
    } catch (error) {
      console.error("Logout error:", error)
      // Fallback logout - ensure we always clear state
      if (typeof window !== 'undefined') {
        localStorage.removeItem("auth_token")
        localStorage.removeItem("firebase_user")
        console.log("Fallback: Local storage cleared")
        window.location.href = "/login"
      }
    }
  }

  // Don't show navigation on auth pages
  if (pathname?.startsWith('/login') || pathname?.startsWith('/signup') || pathname?.startsWith('/auth-success')) {
    return null
  }
  
  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-2">
      <div className="max-w-7xl mx-auto flex space-x-2">
        <Link href="/dashboard">
          <Button 
            variant={pathname === "/dashboard" ? "default" : "ghost"} 
            size="sm"
            className="flex items-center"
          >
            <BarChart3 className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
        </Link>
        <Link href="/vapi">
          <Button 
            variant={pathname === "/vapi" ? "default" : "ghost"} 
            size="sm"
            className="flex items-center"
          >
            <Settings className="mr-2 h-4 w-4" />
            AI Control
          </Button>
        </Link>
        <Link href="/settings">
          <Button 
            variant={pathname === "/settings" ? "default" : "ghost"} 
            size="sm"
            className="flex items-center"
          >
            Settings
          </Button>
        </Link>
        <div className="flex-1" />
        {!isAuthed ? (
          <>
            <Link href="/login"><Button variant="outline" size="sm">Login</Button></Link>
            <Link href="/signup"><Button size="sm">Sign up</Button></Link>
          </>
        ) : (
          <Button variant="destructive" size="sm" onClick={logout}>Logout</Button>
        )}
      </div>
    </nav>
  )
}
