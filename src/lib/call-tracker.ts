// Call tracking utility for real-time updates
let lastUpdateTimestamp = Date.now()

// In-memory storage for calls (in production, use a database)
export let vapiCalls: any[] = [
  {
    id: 'sample-1',
    phoneNumber: '+919056046578',
    status: 'completed',
    duration: '2m 34s',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    voice: 'sarah',
    callType: 'twilio_ai_with_vapi_enhancement',
    twilioCallId: 'CA1234567890abcdef',
    script: 'Welcome to our AI Sales Assistant!'
  },
  {
    id: 'sample-2',
    phoneNumber: '+919876543210',
    status: 'completed',
    duration: '1m 45s',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    voice: 'mike',
    callType: 'twilio_ai_with_vapi_enhancement',
    twilioCallId: 'CA0987654321fedcba',
    script: 'Special offers on electronics!'
  },
  {
    id: 'sample-3',
    phoneNumber: '+919876543211',
    status: 'initiated',
    duration: 'N/A',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    voice: 'emma',
    callType: 'twilio_ai_with_vapi_enhancement',
    twilioCallId: 'CAabcdef1234567890',
    script: 'Product demonstration call'
  }
]

export function notifyCallUpdate() {
  lastUpdateTimestamp = Date.now()
}

export function getLastUpdateTimestamp() {
  return lastUpdateTimestamp
}

export function hasUpdatesSince(lastSeen: string): boolean {
  return Date.parse(lastSeen) < lastUpdateTimestamp
}

export function addCall(call: any) {
  vapiCalls.unshift(call)
}

export function updateCallStatus(twilioCallId: string, status: string, duration?: string) {
  const callIndex = vapiCalls.findIndex(call => call.twilioCallId === twilioCallId)
  if (callIndex !== -1) {
    vapiCalls[callIndex].status = status
    if (duration) {
      vapiCalls[callIndex].duration = duration
    }
    vapiCalls[callIndex].lastUpdated = new Date().toISOString()
  }
}
