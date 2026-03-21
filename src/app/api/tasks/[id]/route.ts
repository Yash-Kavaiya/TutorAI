import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDoc, nowIso } from '@/lib/firebase/db'
import { refundEscrow } from '@/lib/coins/wallet'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const snap = await col.tasks().doc(params.id).get()
  const task = fromDoc(snap)
  if (!task) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: task })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const snap = await col.tasks().doc(params.id).get()
  if (!snap.exists) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  const task = snap.data() as Record<string, unknown>

  if (task.studentId !== session.user.id && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()

  // Cancellation — refund escrow
  if (body.status === 'cancelled' && task.status === 'open') {
    await col.tasks().doc(params.id).update({ status: 'cancelled', cancelledAt: nowIso(), updatedAt: nowIso() })
    await refundEscrow(task.studentId as string, task.coinBudget as number, params.id)
    return NextResponse.json({ success: true, data: { ...task, id: params.id, status: 'cancelled' } })
  }

  const update: Record<string, unknown> = { updatedAt: nowIso() }
  const allowed = ['title', 'description', 'deadline']
  for (const k of allowed) {
    if (k in body) update[k] = body[k]
  }
  await col.tasks().doc(params.id).update(update)
  const updated = await col.tasks().doc(params.id).get()
  return NextResponse.json({ success: true, data: fromDoc(updated) })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const snap = await col.tasks().doc(params.id).get()
  if (!snap.exists) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  const task = snap.data() as Record<string, unknown>

  if (task.studentId !== session.user.id && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  if (!['open', 'cancelled', 'expired'].includes(task.status as string)) {
    return NextResponse.json({ success: false, error: 'Cannot delete an active task' }, { status: 400 })
  }

  if (task.status === 'open') {
    await refundEscrow(task.studentId as string, task.coinBudget as number, params.id)
  }

  await col.tasks().doc(params.id).delete()
  return NextResponse.json({ success: true, message: 'Task deleted' })
}
