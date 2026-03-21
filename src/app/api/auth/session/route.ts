import { NextRequest, NextResponse } from 'next/server'
import { adminAuth } from '@/lib/firebase/admin'
import { col, nowIso } from '@/lib/firebase/db'

const SESSION_DURATION_MS  = 60 * 60 * 24 * 5 * 1000  // 5 days
const SESSION_DURATION_SEC = SESSION_DURATION_MS / 1000

export async function POST(request: NextRequest) {
  try {
    const { idToken, role = 'student', name = '' } = await request.json()
    if (!idToken) {
      return NextResponse.json({ success: false, error: 'Missing ID token' }, { status: 400 })
    }

    // Verify the ID token first
    const decoded = await adminAuth.verifyIdToken(idToken)

    // Set custom claims if role not already set
    const existingClaims = decoded as Record<string, unknown>
    if (!existingClaims.role) {
      await adminAuth.setCustomUserClaims(decoded.uid, { role })
    }

    // Ensure user doc exists in Firestore
    const userRef = col.users().doc(decoded.uid)
    const userSnap = await userRef.get()
    if (!userSnap.exists) {
      await userRef.set({
        uid:           decoded.uid,
        email:         decoded.email ?? '',
        name:          name || decoded.name || decoded.email || '',
        image:         decoded.picture ?? null,
        role:          role,
        emailVerified: decoded.email_verified ?? false,
        createdAt:     nowIso(),
        updatedAt:     nowIso(),
        isActive:      true,
        coinBalance:   100,  // welcome bonus
      })

      // Create welcome coin wallet + transaction
      await col.coinWallets().doc(decoded.uid).set({
        userId:       decoded.uid,
        balance:      100,
        escrowBalance:0,
        totalEarned:  100,
        totalSpent:   0,
        createdAt:    nowIso(),
        updatedAt:    nowIso(),
      })
      await col.coinTransactions().add({
        userId:        decoded.uid,
        type:          'welcome_bonus',
        amount:        100,
        balanceAfter:  100,
        referenceType: 'system',
        description:   'Welcome bonus — 100 coins to get started!',
        createdAt:     nowIso(),
      })
    }

    // Create Firebase session cookie
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_DURATION_MS,
    })

    const response = NextResponse.json({ success: true })
    response.cookies.set('__session', sessionCookie, {
      maxAge:   SESSION_DURATION_SEC,
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path:     '/',
    })
    return response
  } catch (err) {
    console.error('Session creation error:', err)
    return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.set('__session', '', { maxAge: 0, path: '/' })
  return response
}
