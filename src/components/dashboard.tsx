"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Phone, Clock, Users, TrendingUp, RefreshCw, Calendar, MapPin, Activity } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CallData {
  id: string
  phoneNumber: string
  status: string
  duration?: string
  timestamp: string
  result?: string
  twilioCallId?: string
  callType?: string
  voice?: string
  script?: string
}

interface DashboardStats {
  totalCalls: number
  completedCalls: number
  activeCalls: number
  totalDuration: string
  successRate: number
  recentCalls: CallData[]
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCalls: 0,
    completedCalls: 0,
    activeCalls: 0,
    totalDuration: '0 min',
    successRate: 0,
    recentCalls: []
  })
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const router = useRouter()

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/vapi')
      if (response.ok) {
        const data = await response.json()
        const calls = data.calls || []
        
        // Calculate statistics
        const totalCalls = calls.length
        const completedCalls = calls.filter((call: CallData) => call.status === 'completed').length
        const activeCalls = calls.filter((call: CallData) => call.status === 'initiated' || call.status === 'ringing').length
        
        // Calculate total duration (convert to minutes)
        let totalMinutes = 0
        calls.forEach((call: CallData) => {
          if (call.duration) {
            const durationStr = call.duration.toString()
            if (durationStr.includes('min')) {
              totalMinutes += parseInt(durationStr.replace(/\D/g, '')) || 0
            } else if (durationStr.includes('sec')) {
              totalMinutes += Math.ceil((parseInt(durationStr.replace(/\D/g, '')) || 0) / 60)
            }
          }
        })
        
        const totalDuration = totalMinutes > 0 ? `${totalMinutes} min` : '0 min'
        const successRate = totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0
        
        // Get recent calls (last 10)
        const recentCalls = calls
          .sort((a: CallData, b: CallData) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 10)
        
        setStats({
          totalCalls,
          completedCalls,
          activeCalls,
          totalDuration,
          successRate,
          recentCalls
        })
        
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkForUpdates = async () => {
    try {
      // Simple approach: just fetch fresh data every time
      await fetchDashboardData()
    } catch (error) {
      console.error('Error checking for updates:', error)
    }
  }

  useEffect(() => {
    fetchDashboardData()
    
    // Simple and reliable: refresh every 10 seconds
    const interval = setInterval(fetchDashboardData, 10000)
    
    return () => clearInterval(interval)
  }, [])

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`
    return date.toLocaleDateString()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500'
      case 'initiated': return 'bg-blue-500'
      case 'ringing': return 'bg-yellow-500'
      case 'failed': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed'
      case 'initiated': return 'In Progress'
      case 'ringing': return 'Ringing'
      case 'failed': return 'Failed'
      default: return status
    }
  }

  const navigateToVapi = () => {
    router.push('/vapi')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Sales Girl Dashboard</h1>
          <p className="text-gray-600 mt-2">Real-time monitoring of your AI sales calls and performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="text-sm text-gray-500">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-600">Live</span>
            </div>
          </div>
          <Button onClick={fetchDashboardData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
            <Phone className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalCalls}</div>
            <p className="text-xs text-muted-foreground">All time calls made</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Calls</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completedCalls}</div>
            <p className="text-xs text-muted-foreground">Successfully completed</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Calls</CardTitle>
            <Users className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.activeCalls}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.successRate}%</div>
            <p className="text-xs text-muted-foreground">Call completion rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2 text-blue-600" />
              Total Call Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats.totalDuration}</div>
            <p className="text-sm text-gray-600 mt-2">Cumulative time spent on calls</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-green-600" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button onClick={navigateToVapi} className="w-full" size="lg">
                <Phone className="h-4 w-4 mr-2" />
                Make New AI Call
              </Button>
              <p className="text-xs text-gray-500 text-center">Start a new AI-powered sales call</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Calls Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-gray-600" />
            Recent Call Activity
          </CardTitle>
          <CardDescription>Latest calls and their current status</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.recentCalls.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Phone className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No calls made yet</p>
              <p className="text-sm">Start making calls to see activity here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Phone Number</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Duration</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Voice</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Time</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentCalls.map((call) => (
                    <tr key={call.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium">{call.phoneNumber}</div>
                        {call.twilioCallId && (
                          <div className="text-xs text-gray-500">ID: {call.twilioCallId.slice(-8)}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant="secondary" 
                          className={`${getStatusColor(call.status)} text-white`}
                        >
                          {getStatusText(call.status)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        {call.duration || 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="capitalize">{call.voice || 'Default'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">{formatTimestamp(call.timestamp)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-600">
                          {call.callType?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Standard'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>🔄 <strong>Auto-refresh every 10 seconds</strong> - Dashboard automatically updates with latest call data</p>
        <p className="mt-1">💚 Green dot indicates live monitoring is active</p>
        <p className="mt-1">Click "Refresh" to update manually anytime</p>
      </div>
    </div>
  )
}
