"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { signInWithEmailAndPassword, signInWithGoogle } from '@/lib/firebase-auth'
import Link from 'next/link'

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  // Debug logging
  console.log('LoginPage component rendered');
  console.log('signInWithGoogle function available:', typeof signInWithGoogle);
  console.log('signInWithEmailAndPassword function available:', typeof signInWithEmailAndPassword);

  // Don't automatically clear auth state - let users stay logged in if they want

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await signInWithEmailAndPassword(email, password)
      router.push('/dashboard')
    } catch (error: any) {
      setError(error.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    console.log('=== GOOGLE LOGIN STARTED ===')
    console.log('Google login button clicked!')
    console.log('Current loading state:', isLoading)
    console.log('Current error state:', error)
    
    setIsLoading(true)
    setError('')
    
    console.log('Loading state set to true, error cleared')

    try {
      console.log('About to call signInWithGoogle...')
      const user = await signInWithGoogle()
      console.log('=== GOOGLE SIGN-IN SUCCESS ===')
      console.log('signInWithGoogle returned:', user)
      console.log('User type:', typeof user)
      console.log('User ID:', user?.id)
      console.log('User email:', user?.email)
      console.log('User display name:', user?.displayName)
      
      // Check if we have a user before redirecting
      if (user && user.id) {
        console.log('User authenticated successfully, redirecting to dashboard...')
        console.log('Router object:', router)
        console.log('About to call router.push("/dashboard")')
        
        // Try router.push first
        try {
          await router.push('/dashboard')
          console.log('router.push completed successfully')
        } catch (error) {
          console.log('router.push failed, trying window.location:', error)
          // Fallback to window.location if router.push fails
          window.location.href = '/dashboard'
        }
        
        // Force redirect after a short delay to ensure navigation happens
        setTimeout(() => {
          console.log('Force redirecting to dashboard...')
          console.log('Current auth state before redirect:', { isAuthed: false, user: null })
          window.location.href = '/dashboard'
        }, 1000)
      } else {
        console.error('User object is invalid:', user)
        setError('Authentication succeeded but user data is invalid')
      }
    } catch (error: any) {
      console.error('=== GOOGLE LOGIN ERROR ===')
      console.error('Error object:', error)
      console.error('Error type:', typeof error)
      console.error('Error code:', error?.code)
      console.error('Error message:', error?.message)
      console.error('Error stack:', error?.stack)
      
      // Handle specific Firebase error codes
      if (error?.code === 'auth/popup-blocked') {
        setError('Popup was blocked by browser. Please allow popups for this site.')
      } else if (error?.code === 'auth/popup-closed-by-user') {
        setError('Authentication was cancelled. Please try again.')
      } else if (error?.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized for authentication.')
      } else if (error?.code === 'auth/operation-not-allowed') {
        setError('Google authentication is not enabled for this project.')
      } else {
        setError(error?.message || 'Google login failed')
      }
    } finally {
      console.log('Setting loading to false...')
      setIsLoading(false)
      console.log('=== GOOGLE LOGIN COMPLETED ===')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>Sign in to your AI Sales Girl account</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Google Sign In Button */}
          <Button 
            type="button" 
            variant="outline" 
            className="w-full mb-4" 
            onClick={handleGoogleLogin}
            disabled={isLoading}
            style={{ cursor: isLoading ? 'not-allowed' : 'pointer' }}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {isLoading ? 'Signing in...' : 'Continue with Google'}
          </Button>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>
            {error && (
              <div className="text-red-500 text-sm text-center">{error}</div>
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link href="/signup" className="text-blue-600 hover:text-blue-500">
                Sign up
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
