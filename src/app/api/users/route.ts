import { NextResponse } from 'next/server'

// User registration is handled via Firebase Auth + /api/auth/session
export async function GET() {
  return NextResponse.json({ success: false, error: 'Not implemented' }, { status: 501 })
}
