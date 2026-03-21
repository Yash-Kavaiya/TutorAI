import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDocs, nowIso } from '@/lib/firebase/db'
import { sanitizeText } from '@/lib/utils/sanitize'

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const page   = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit  = Math.min(50, parseInt(searchParams.get('limit') || '20'))

  try {
    let query = col.bookings()
      .where(session.user.role === 'student' ? 'studentId' : 'tutorId', '==', session.user.id)
      .orderBy('sessionDate', 'desc')

    if (status) query = query.where('status', '==', status)

    const snap = await query.get()
    const all   = fromDocs(snap)
    const total = all.length
    const paged = all.slice((page - 1) * limit, page * limit)

    return NextResponse.json({
      success: true,
      data: paged,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'student' && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Only students can create bookings' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { tutorId, subject, sessionDate, duration, sessionType, notes } = body

    if (!tutorId || !subject || !sessionDate || !duration) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const tutorSnap = await col.tutorProfiles().doc(tutorId).get()
    const tutor = tutorSnap.data() as Record<string, unknown>
    if (!tutorSnap.exists || !tutor.isApproved || !tutor.isAvailable) {
      return NextResponse.json({ success: false, error: 'Tutor not available' }, { status: 400 })
    }

    const amount = ((tutor.hourlyRate as number) / 60) * duration
    const bookingData = {
      studentId:   session.user.id,
      tutorId,
      subject,
      sessionDate,
      duration,
      sessionType: sessionType || 'online',
      notes:       notes ? sanitizeText(notes) : null,
      status:      'pending',
      payment:     { amount: Math.round(amount), currency: 'usd' },
      createdAt:   nowIso(),
      updatedAt:   nowIso(),
    }

    const ref = await col.bookings().add(bookingData)
    return NextResponse.json({ success: true, data: { id: ref.id, ...bookingData } }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
