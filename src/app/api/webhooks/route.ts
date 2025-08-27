import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Handle different webhook types
    const { type, data } = body
    
    console.log('Webhook received:', { type, data })
    
    switch (type) {
      case 'vapi_call_completed':
        // Handle VAPI call completion
        console.log('VAPI call completed:', data)
        // Here you would update your database with call results
        break
        
      case 'vapi_call_failed':
        // Handle VAPI call failure
        console.log('VAPI call failed:', data)
        break
        
      case 'vapi_call_started':
        // Handle VAPI call start
        console.log('VAPI call started:', data)
        break
        
      case 'vapi_call_ended':
        // Handle VAPI call end
        console.log('VAPI call ended:', data)
        break
        
      case 'twilio_sms':
        // Handle Twilio SMS webhook
        console.log('Twilio SMS received:', data)
        break
        
      default:
        console.log('Unknown webhook type:', type, data)
    }

    return NextResponse.json({
      success: true,
      message: 'Webhook processed successfully'
    })

  } catch (error) {
    console.error('Webhook API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Webhook endpoint ready',
    supportedTypes: [
      'vapi_call_completed',
      'vapi_call_failed', 
      'vapi_call_started',
      'vapi_call_ended',
      'twilio_sms'
    ]
  })
}
