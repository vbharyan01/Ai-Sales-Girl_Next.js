import { NextRequest, NextResponse } from 'next/server'
import { hasUpdatesSince, getLastUpdateTimestamp } from '@/lib/call-tracker'

// Function to get updated call data
export async function GET(request: NextRequest) {
  try {
    // Get the last update timestamp from query params
    const { searchParams } = new URL(request.url)
    const lastSeen = searchParams.get('lastSeen')
    
    // Import the calls array from the utility file
    const { vapiCalls } = await import('@/lib/call-tracker')
    
    // Check if there are any updates since last seen
    const hasUpdates = lastSeen ? hasUpdatesSince(lastSeen) : true
    
    if (!hasUpdates) {
      return NextResponse.json({
        success: true,
        hasUpdates: false,
        timestamp: getLastUpdateTimestamp()
      })
    }
    
    // Get current call data
    const currentCalls = vapiCalls || []
    
    // Calculate real-time statistics
    const totalCalls = currentCalls.length
    const completedCalls = currentCalls.filter(call => call.status === 'completed').length
    const activeCalls = currentCalls.filter(call => 
      call.status === 'initiated' || call.status === 'ringing'
    ).length
    
    // Calculate total duration
    let totalMinutes = 0
    currentCalls.forEach(call => {
      if (call.duration && call.duration !== 'N/A') {
        const durationStr = call.duration.toString()
        if (durationStr.includes('m')) {
          const minutes = parseInt(durationStr.match(/(\d+)m/)?.[1] || '0')
          const seconds = parseInt(durationStr.match(/(\d+)s/)?.[1] || '0')
          totalMinutes += minutes + (seconds / 60)
        }
      }
    })
    
    const totalDuration = totalMinutes > 0 ? `${Math.floor(totalMinutes)}m ${Math.round((totalMinutes % 1) * 60)}s` : '0m 0s'
    const successRate = totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0
    
    // Get recent calls (last 10)
    const recentCalls = currentCalls
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)
    
    return NextResponse.json({
      success: true,
      hasUpdates: true,
      timestamp: getLastUpdateTimestamp(),
      data: {
        totalCalls,
        completedCalls,
        activeCalls,
        totalDuration,
        successRate,
        recentCalls
      }
    })
    
  } catch (error) {
    console.error('Status API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}
