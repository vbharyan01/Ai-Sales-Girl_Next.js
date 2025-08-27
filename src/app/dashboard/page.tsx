"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Dashboard from '@/components/dashboard'
import { useAuth } from '@/components/auth-provider'

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  const { isAuthed, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthed) {
      router.push('/login')
    }
  }, [isLoading, isAuthed, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (!isAuthed) {
    return null
  }

  return <Dashboard />
}
