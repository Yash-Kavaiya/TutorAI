import { NextResponse } from 'next/server'
// NextAuth removed — auth is handled by Firebase Auth + /api/auth/session
export async function GET() { return NextResponse.json({ error: 'Not found' }, { status: 404 }) }
export async function POST() { return NextResponse.json({ error: 'Not found' }, { status: 404 }) }
