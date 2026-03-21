import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDoc, nowIso } from '@/lib/firebase/db'

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  if (session.user.id !== params.id && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  const snap = await col.users().doc(params.id).get()
  const user = fromDoc(snap)
  if (!user) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })

  return NextResponse.json({ success: true, data: user })
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  if (session.user.id !== params.id && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const allowed = ['name', 'image'] as const
    const update: Record<string, unknown> = { updatedAt: nowIso() }
    for (const key of allowed) {
      if (key in body) update[key] = body[key]
    }
    await col.users().doc(params.id).update(update)
    const snap = await col.users().doc(params.id).get()
    return NextResponse.json({ success: true, data: fromDoc(snap) })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
