import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDoc, nowIso } from '@/lib/firebase/db'
import { sanitizeHtml } from '@/lib/utils/sanitize'

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const snap = await col.tutorProfiles().doc(params.id).get()
    const profile = fromDoc(snap)
    if (!profile) return NextResponse.json({ success: false, error: 'Tutor not found' }, { status: 404 })

    // Increment profile views (fire and forget)
    const currentViews = ((profile as Record<string, unknown>).profileViews as number) ?? 0
    col.tutorProfiles().doc(params.id).update({ profileViews: currentViews + 1 }).catch(() => {})

    return NextResponse.json({ success: true, data: profile })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  try {
    const snap = await col.tutorProfiles().doc(params.id).get()
    if (!snap.exists) return NextResponse.json({ success: false, error: 'Tutor not found' }, { status: 404 })
    const profile = snap.data() as Record<string, unknown>

    if (profile.userId !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    if (body.bio) body.bio = sanitizeHtml(body.bio)
    body.updatedAt = nowIso()

    await col.tutorProfiles().doc(params.id).update(body)
    const updated = await col.tutorProfiles().doc(params.id).get()
    return NextResponse.json({ success: true, data: fromDoc(updated) })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  try {
    const snap = await col.tutorProfiles().doc(params.id).get()
    if (!snap.exists) return NextResponse.json({ success: false, error: 'Tutor not found' }, { status: 404 })
    const profile = snap.data() as Record<string, unknown>

    if (profile.userId !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    await col.tutorProfiles().doc(params.id).update({ isAvailable: false, isApproved: false, updatedAt: nowIso() })
    return NextResponse.json({ success: true, message: 'Profile deactivated' })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
