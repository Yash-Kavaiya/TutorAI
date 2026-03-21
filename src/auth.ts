/**
 * Firebase-backed auth helper — mirrors the old NextAuth `auth()` shape
 * so all server components and API routes work without changes.
 */
import { cookies } from 'next/headers'
import { adminAuth } from '@/lib/firebase/admin'
import type { NextRequest } from 'next/server'

export interface AuthUser {
  id: string      // Firebase UID
  uid: string
  email: string
  name: string
  role: 'student' | 'tutor' | 'admin'
  image: string | null
}

export interface AuthSession {
  user: AuthUser
}

function decodeSessionUser(decoded: Record<string, unknown>): AuthUser {
  return {
    id:    decoded.uid as string,
    uid:   decoded.uid as string,
    email: (decoded.email as string) ?? '',
    name:  (decoded.name as string) ?? (decoded.email as string) ?? '',
    role:  ((decoded.role as string) ?? 'student') as 'student' | 'tutor' | 'admin',
    image: (decoded.picture as string) ?? null,
  }
}

/** For Server Components — reads session cookie via next/headers */
export async function auth(): Promise<AuthSession | null> {
  const cookieStore = cookies()
  const sessionCookie = cookieStore.get('__session')?.value
  if (!sessionCookie) return null
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true)
    return { user: decodeSessionUser(decoded as unknown as Record<string, unknown>) }
  } catch {
    return null
  }
}

/** For API Route Handlers — reads session cookie from NextRequest */
export async function authFromRequest(request: NextRequest): Promise<AuthSession | null> {
  const sessionCookie = request.cookies.get('__session')?.value
  if (!sessionCookie) return null
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true)
    return { user: decodeSessionUser(decoded as unknown as Record<string, unknown>) }
  } catch {
    return null
  }
}
