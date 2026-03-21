import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDocs, nowIso } from '@/lib/firebase/db'
import { sanitizeHtml } from '@/lib/utils/sanitize'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const subject = searchParams.get('subject') || ''
    const q       = searchParams.get('q') || ''
    const page    = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit   = Math.min(50, parseInt(searchParams.get('limit') || '20'))

    let query = col.tutorProfiles()
      .where('isApproved', '==', true)
      .where('isAvailable', '==', true)

    if (subject) query = query.where('subjects', 'array-contains', subject)

    const snap = await query.orderBy('stats.averageRating', 'desc').limit(limit * page).get()
    let tutors = fromDocs(snap)

    // Client-side text filter for query (Firestore doesn't support full-text)
    if (q) {
      const lower = q.toLowerCase()
      tutors = tutors.filter((t: Record<string, unknown>) => {
        const headline = String(t.headline || '').toLowerCase()
        const bio      = String(t.bio || '').toLowerCase()
        const subjects = (t.subjects as string[] || []).join(' ').toLowerCase()
        const tags     = (t.tags as string[] || []).join(' ').toLowerCase()
        return headline.includes(lower) || bio.includes(lower) ||
               subjects.includes(lower) || tags.includes(lower)
      })
    }

    const total  = tutors.length
    const offset = (page - 1) * limit
    const paged  = tutors.slice(offset, offset + limit)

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
  if (session.user.role !== 'tutor' && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Only tutors can create profiles' }, { status: 403 })
  }

  try {
    const body = await request.json()

    // Check if profile already exists (keyed by userId)
    const existing = await col.tutorProfiles().doc(session.user.id).get()
    if (existing.exists) {
      return NextResponse.json(
        { success: false, error: 'Tutor profile already exists. Use PATCH to update.' },
        { status: 409 }
      )
    }

    const data = {
      ...body,
      bio:       body.bio ? sanitizeHtml(body.bio) : '',
      userId:    session.user.id,
      isApproved: true,
      isAvailable: true,
      stats: { averageRating: 0, totalReviews: 0, totalSessions: 0 },
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }

    await col.tutorProfiles().doc(session.user.id).set(data)
    return NextResponse.json({ success: true, data: { id: session.user.id, ...data } }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
