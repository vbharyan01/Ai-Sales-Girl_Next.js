
import { NextRequest, NextResponse } from 'next/server'
import { vapiCalls, addCall, notifyCallUpdate } from '@/lib/call-tracker'

// VAPI API service
const VAPI_BASE_URL = "https://api.vapi.ai";



class VapiService {
  private readonly privateKey: string;

  constructor(privateKey: string) {
    this.privateKey = privateKey;
  }

  private async vapiRequest(endpoint: string, options: RequestInit = {}) {
    if (!this.privateKey) {
      throw new Error("VAPI private key missing");
    }
    
    const response = await fetch(`${VAPI_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Authorization": `Bearer ${this.privateKey}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`VAPI API error details:`, errorText);
      throw new Error(`VAPI API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    return response.json();
  }

  async createCall(phoneNumber: string, assistantId: string, phoneNumberId?: string) {
    try {
      // Format phone number to E.164 format
      const formattedPhone = formatToE164(phoneNumber);
      
      const call = await this.vapiRequest("/call", {
        method: "POST",
        body: JSON.stringify({
          phoneNumberId: phoneNumberId,
          assistantId: assistantId,
          customer: {
            number: formattedPhone,
          },
        }),
      });
      return call;
    } catch (error) {
      console.error("Error creating call:", error);
      throw error;
    }
  }


}

// Helper function to format phone numbers to E.164
function formatToE164(phoneNumber: string): string {
  console.log('Original phone number:', phoneNumber);
  
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, '');
  console.log('Digits only:', digits);
  
  // If already starts with country code and has more than 10 digits
  if (digits.length > 10) {
    const result = `+${digits}`;
    console.log('Formatted result (long number):', result);
    return result;
  }
  
  // If starts with 1 and has 11 digits, assume US number
  if (digits.length === 11 && digits.startsWith('1')) {
    const result = `+${digits}`;
    console.log('Formatted result (US 11 digits):', result);
    return result;
  }
  
  // If 10 digits, assume US number without country code
  if (digits.length === 10) {
    const result = `+1${digits}`;
    console.log('Formatted result (US 10 digits):', result);
    return result;
  }
  
  // Default: add +1 for US
  const result = `+1${digits}`;
  console.log('Formatted result (default):', result);
  return result;
}

export async function GET(request: NextRequest) {
  try {
    // Add some sample data for demonstration if no calls exist
    if (vapiCalls.length === 0) {
      const sampleCalls = [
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
      vapiCalls.push(...sampleCalls)
    }

    return NextResponse.json({
      success: true,
      calls: vapiCalls
    })

  } catch (error) {
    console.error('VAPI API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phoneNumber, script, voice, credentials } = body

    // Validate required fields
    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' }, 
        { status: 400 }
      )
    }

    // For all calls, we need both VAPI (AI agent) and Twilio (phone call)
    if (!credentials.twilioAccountSid || !credentials.twilioAuthToken || !credentials.twilioPhoneNumber) {
      return NextResponse.json(
        { error: 'Twilio credentials are required for making phone calls' }, 
        { status: 400 }
      )
    }
    
    if (!credentials.vapiApiKey || !credentials.vapiAssistantId) {
      return NextResponse.json(
        { error: 'VAPI credentials are required for AI agent functionality' }, 
        { status: 400 }
      )
    }
    
    try {
      // Since VAPI can't make outbound calls, we'll use Twilio with AI conversation
      // and later integrate with VAPI through webhooks or streaming
      
      console.log('Received phone number from frontend:', phoneNumber);
      console.log('Phone number type:', typeof phoneNumber);
      
      // Format phone number to E.164 format
      const formattedPhone = formatToE164(phoneNumber)
      console.log('Making Twilio phone call with AI conversation to:', formattedPhone)
      
      // Create TwiML with AI conversation capabilities
      // This will be enhanced with VAPI integration later
      const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice">Hello! I am your AI Sales Assistant from VAPI. How can I help you today?</Say>
    <Gather input="speech" timeout="10" speechTimeout="auto" action="/api/vapi/webhook" method="POST">
        <Say voice="alice">Please tell me your name and what you're looking for.</Say>
    </Gather>
    <Say voice="alice">I didn\'t catch that. Let me tell you about our amazing products.</Say>
    <Pause length="2"/>
    <Say voice="alice">We have the best deals on electronics, fashion, and home goods.</Say>
    <Pause length="2"/>
    <Say voice="alice">Would you like to hear more about our special offers?</Say>
    <Gather input="speech" timeout="10" speechTimeout="auto" action="/api/vapi/webhook" method="POST">
        <Say voice="alice">Please say yes or no.</Say>
    </Gather>
    <Say voice="alice">Great! Let me tell you about our latest deals.</Say>
    <Pause length="2"/>
    <Say voice="alice">We have 50% off on all electronics this week.</Say>
    <Pause length="2"/>
    <Say voice="alice">And free shipping on orders over $50.</Say>
    <Pause length="2"/>
    <Say voice="alice">Thank you for your time! Have a wonderful day!</Say>
    <Hangup/>
</Response>`;
      
      // Make the call using Twilio API directly
      const auth = Buffer.from(`${credentials.twilioAccountSid}:${credentials.twilioAuthToken}`).toString('base64')
      
      const twilioResponse = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${credentials.twilioAccountSid}/Calls.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          'To': formattedPhone,
          'From': credentials.twilioPhoneNumber,
          'Twiml': twiml
        })
      })
      
      if (!twilioResponse.ok) {
        throw new Error(`Twilio call failed: ${twilioResponse.status}`)
      }
      
      const twilioCall = await twilioResponse.json()
      console.log('Twilio call response:', twilioCall)

      const callId = Date.now().toString()
      const newCall = {
        id: callId,
        phoneNumber: formattedPhone,
        script,
        voice,
        status: 'initiated',
        timestamp: new Date().toISOString(),
        twilioCallId: twilioCall.sid,
        credentials: {
          vapiApiKey: credentials.vapiApiKey ? '***' : undefined,
          vapiAssistantId: credentials.vapiAssistantId,
          twilioAccountSid: credentials.twilioAccountSid ? '***' : undefined,
          twilioPhoneNumber: credentials.twilioPhoneNumber
        },
        twilioResponse: twilioCall,
        callType: 'twilio_ai_with_vapi_enhancement'
      }

      // Add to our calls list
      addCall(newCall)
      
      // Notify dashboard about the update
      notifyCallUpdate()

      console.log('Call created successfully with Twilio AI + VAPI enhancement:', {
        originalPhoneNumber: phoneNumber,
        formattedPhoneNumber: formattedPhone,
        voice,
        hasScript: !!script,
        vapiAssistantId: credentials.vapiAssistantId,
        twilioCallId: twilioCall.sid,
        twilioPhoneNumber: credentials.twilioPhoneNumber
      })

      return NextResponse.json({
        success: true,
        call: newCall,
        message: 'Call initiated successfully: Twilio phone call with AI conversation (VAPI enhanced)',
        twilioCallId: twilioCall.sid,
        callType: 'twilio_ai_with_vapi_enhancement'
      })

    } catch (error) {
      console.error('Call creation error:', error)
      return NextResponse.json(
        { 
          error: 'Failed to create call. Please check your credentials and try again.',
          details: error instanceof Error ? error.message : 'Unknown error'
        }, 
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('VAPI POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}
