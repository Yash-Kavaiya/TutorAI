import { NextRequest, NextResponse } from 'next/server'

/** Decode JWT payload without signature verification — edge-safe.
 *  Full verification happens inside each API route via Firebase Admin. */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split('.')[1]
    const padded  = payload.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get('__session')?.value

  const isProtectedRoute = pathname.startsWith('/dashboard')
  const isTutorRoute     = pathname.startsWith('/dashboard/tutor')
  const isAuthRoute      = pathname.startsWith('/login') || pathname.startsWith('/register')

  if (isAuthRoute && sessionCookie) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (isProtectedRoute && !sessionCookie) {
    const callbackUrl = encodeURIComponent(pathname)
    return NextResponse.redirect(new URL(`/login?callbackUrl=${callbackUrl}`, request.url))
  }

  if (isTutorRoute && sessionCookie) {
    const payload = decodeJwtPayload(sessionCookie)
    if (payload?.role === 'student') {
      return NextResponse.redirect(new URL('/dashboard/student', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
