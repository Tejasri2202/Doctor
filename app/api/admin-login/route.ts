import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { email, password } = await request.json()
  if (!email || !password) {
    return NextResponse.json(
      { success: false, error: 'Email and password are required' },
      { status: 400 }
    )
  }
  if (email === 'admin@gmail.com' && password === '1234') {
    return NextResponse.json({
      success: true,
      user: {
        id: '1',
        name: 'Admin User',
        email: 'admin@gmail.com',
      }
    })
  }

  return NextResponse.json(
    { success: false, error: 'Invalid credentials' },
    { status: 401 }
  )
}