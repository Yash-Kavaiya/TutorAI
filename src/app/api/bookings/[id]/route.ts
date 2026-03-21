import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDoc, nowIso } from '@/lib/firebase/db'

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  try {
    const snap = await col.bookings().doc(params.id).get()
    const booking = fromDoc(snap) as Record<string, unknown> | null
    if (!booking) return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })

    const isParticipant = booking.studentId === session.user.id || booking.tutorId === session.user.id
    if (!isParticipant && session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ success: true, data: booking })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  try {
    const snap = await col.bookings().doc(params.id).get()
    const booking = snap.data() as Record<string, unknown>
    if (!snap.exists) return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })

    const isStudent = booking.studentId === session.user.id
    const isTutor   = booking.tutorId   === session.user.id
    if (!isStudent && !isTutor && session.user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const body: Record<string, unknown> = await request.json()
    const updateData: Record<string, unknown> = { updatedAt: nowIso() }

    if (body.status) {
      if (body.status === 'completed' && !isTutor && session.user.role !== 'admin') {
        return NextResponse.json({ success: false, error: 'Only tutors can mark complete' }, { status: 403 })
      }
      if (body.status === 'confirmed' && !isTutor && session.user.role !== 'admin') {
        return NextResponse.json({ success: false, error: 'Only tutors can confirm' }, { status: 403 })
      }
      updateData.status = body.status
      if (body.status === 'cancelled') {
        updateData.cancelledBy = session.user.id
        if (body.cancellationReason) updateData.cancellationReason = body.cancellationReason
      }
    }
    if (body.meetingLink) updateData.meetingLink = body.meetingLink

    await col.bookings().doc(params.id).update(updateData)
    const updated = await col.bookings().doc(params.id).get()
    return NextResponse.json({ success: true, data: fromDoc(updated) })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
