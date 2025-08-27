import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.formData()
    const speechResult = body.get('SpeechResult')
    const confidence = body.get('Confidence')
    const callSid = body.get('CallSid')
    
    console.log('VAPI Webhook received:', {
      speechResult,
      confidence,
      callSid
    })
    
    // Here you can integrate with VAPI's AI to get dynamic responses
    // For now, we'll return a simple response
    let response = ''
    
    if (speechResult) {
      const lowerSpeech = speechResult.toString().toLowerCase()
      
      if (lowerSpeech.includes('yes') || lowerSpeech.includes('yeah') || lowerSpeech.includes('sure')) {
        response = 
          '<Response>' +
            '<Say voice="alice">Excellent! Let me tell you about our exclusive deals.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">We have 50% off on all electronics this week.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">And free shipping on orders over $50.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">Would you like me to send you our weekly deals newsletter?</Say>' +
            '<Gather input="speech" timeout="10" speechTimeout="auto">' +
              '<Say voice="alice">Please say yes or no.</Say>' +
            '</Gather>' +
            '<Say voice="alice">Perfect! I\'ll send you our product catalog.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">Thank you for your time! Have a wonderful day!</Say>' +
            '<Hangup/>' +
          '</Response>'
      } else if (lowerSpeech.includes('no') || lowerSpeech.includes('not') || lowerSpeech.includes('nope')) {
        response = 
          '<Response>' +
            '<Say voice="alice">No problem at all! Let me tell you about our other services.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">We also offer free consultations and personalized recommendations.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">Would you like to schedule a free consultation call?</Say>' +
            '<Gather input="speech" timeout="10" speechTimeout="auto">' +
              '<Say voice="alice">Please say yes or no.</Say>' +
            '</Gather>' +
            '<Say voice="alice">Thank you for your time! Have a wonderful day!</Say>' +
            '<Hangup/>' +
          '</Response>'
      } else {
        // Generic response for other speech input
        response = 
          '<Response>' +
            '<Say voice="alice">Thank you for sharing that with me!</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">Let me tell you about our amazing products.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">We have the best deals on electronics, fashion, and home goods.</Say>' +
            '<Pause length="1"/>' +
            '<Say voice="alice">Would you like to hear more about our special offers?</Say>' +
            '<Gather input="speech" timeout="10" speechTimeout="auto">' +
              '<Say voice="alice">Please say yes or no.</Say>' +
            '</Gather>' +
            '<Say voice="alice">Thank you for your time! Have a wonderful day!</Say>' +
            '<Hangup/>' +
          '</Response>'
      }
    } else {
      // No speech detected
      response = 
        '<Response>' +
          '<Say voice="alice">I didn\'t catch that. Let me tell you about our amazing products.</Say>' +
          '<Pause length="1"/>' +
          '<Say voice="alice">We have the best deals on electronics, fashion, and home goods.</Say>' +
          '<Pause length="1"/>' +
          '<Say voice="alice">Would you like to hear more about our special offers?</Say>' +
          '<Gather input="speech" timeout="10" speechTimeout="auto">' +
            '<Say voice="alice">Please say yes or no.</Say>' +
          '</Gather>' +
          '<Say voice="alice">Thank you for your time! Have a wonderful day!</Say>' +
          '<Hangup/>' +
        '</Response>'
    }
    
    return new NextResponse(response, {
      headers: {
        'Content-Type': 'application/xml'
      }
    })
    
  } catch (error) {
    console.error('Webhook error:', error)
    
    // Fallback response
    const fallbackResponse = 
      '<Response>' +
        '<Say voice="alice">I apologize for the technical difficulty.</Say>' +
        '<Pause length="1"/>' +
        '<Say voice="alice">Let me tell you about our amazing products.</Say>' +
        '<Pause length="1"/>' +
        '<Say voice="alice">We have the best deals on electronics, fashion, and home goods.</Say>' +
        '<Pause length="1"/>' +
        '<Say voice="alice">Thank you for your time! Have a wonderful day!</Say>' +
        '<Hangup/>' +
      '</Response>'
    
    return new NextResponse(fallbackResponse, {
      headers: {
        'Content-Type': 'application/xml'
      }
    })
  }
}
