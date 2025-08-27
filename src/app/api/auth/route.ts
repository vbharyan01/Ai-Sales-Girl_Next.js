import { NextRequest, NextResponse } from 'next/server'

// Handle CORS preflight requests
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}

export async function POST(request: NextRequest) {
  try {
    console.log('Auth API POST request received');
    console.log('Request method:', request.method);
    console.log('Request URL:', request.url);
    console.log('Request headers:', Object.fromEntries(request.headers.entries()));
    
    const body = await request.json()
    console.log('Request body:', body);
    
    const { uid, email, displayName, photoURL } = body

    // For now, accept the user data without token verification
    // In production, you would verify the Firebase ID token here
    
    // Here you would typically:
    // 1. Create/update user in your database
    // 2. Generate a session token
    // 3. Return the token

    // For now, return a mock token
    const mockToken = `mock_token_${uid}_${Date.now()}`
    
    console.log('Returning success response with token:', mockToken);
    
    return NextResponse.json({
      success: true,
      token: mockToken,
      user: { uid, email, displayName, photoURL }
    }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    })

  } catch (error) {
    console.error('Auth API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 })
    }

    const token = authHeader.split('Bearer ')[1]
    
    // Here you would verify the token
    // For now, return mock user data
    return NextResponse.json({
      success: true,
      user: {
        uid: 'mock_uid',
        email: 'user@example.com',
        displayName: 'Mock User'
      }
    }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    })

  } catch (error) {
    console.error('Auth GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}
