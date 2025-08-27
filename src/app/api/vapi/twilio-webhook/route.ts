import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const callSid = formData.get('CallSid') as string
    const callStatus = formData.get('CallStatus') as string
    const callDuration = formData.get('CallDuration') as string
    
    if (!callSid) {
      return NextResponse.json({ error: 'CallSid is required' }, { status: 400 })
    }
    
    // Import the utility functions
    try {
      const { updateCallStatus, notifyCallUpdate } = await import('@/lib/call-tracker')
      
      // Update call status and duration
      updateCallStatus(callSid, callStatus, callDuration)
      
      // Notify dashboard about the update
      notifyCallUpdate()
      
      console.log(`Call ${callSid} status updated to: ${callStatus}`)
      
    } catch (error) {
      console.error('Error updating call status:', error)
    }
    
    // Return TwiML response (empty for status callbacks)
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><Response></Response>',
      {
        headers: {
          'Content-Type': 'application/xml',
        },
      }
    )
    
  } catch (error) {
    console.error('Twilio webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
