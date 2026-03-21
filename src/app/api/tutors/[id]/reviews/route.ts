import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDocs, nowIso } from '@/lib/firebase/db'
import { sanitizeText } from '@/lib/utils/sanitize'
import { z } from 'zod'

const createReviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(100).optional(),
  body: z.string().min(20, 'Review must be at least 20 characters').max(2000),
  subRatings: z.object({
    communication: z.number().int().min(1).max(5).optional(),
    expertise: z.number().int().min(1).max(5).optional(),
    punctuality: z.number().int().min(1).max(5).optional(),
    helpfulness: z.number().int().min(1).max(5).optional(),
  }).optional(),
})

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const { searchParams } = new URL(request.url)
  const page  = Math.max(1, Number(searchParams.get('page') || 1))
  const limit = Math.min(50, Number(searchParams.get('limit') || 10))

  try {
    const snap = await col.reviews()
      .where('tutorId', '==', params.id)
      .where('isVisible', '==', true)
      .orderBy('createdAt', 'desc')
      .get()
    const all    = fromDocs(snap)
    const total  = all.length
    const paged  = all.slice((page - 1) * limit, page * limit)
    return NextResponse.json({
      success: true,
      data: paged,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  try {
    const body   = await request.json()
    const parsed = createReviewSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    // Verify booking
    const bookingSnap = await col.bookings().doc(parsed.data.bookingId).get()
    if (!bookingSnap.exists) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }
    const booking = bookingSnap.data() as Record<string, unknown>
    if (booking.status !== 'completed') {
      return NextResponse.json({ success: false, error: 'You can only review after a completed session' }, { status: 400 })
    }
    if (booking.studentId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (booking.reviewSubmitted) {
      return NextResponse.json({ success: false, error: 'You already reviewed this session' }, { status: 409 })
    }

    const reviewData = {
      bookingId:  parsed.data.bookingId,
      studentId:  session.user.id,
      tutorId:    params.id,
      rating:     parsed.data.rating,
      title:      parsed.data.title || null,
      body:       sanitizeText(parsed.data.body),
      subRatings: parsed.data.subRatings || null,
      isVerified: true,
      isVisible:  true,
      createdAt:  nowIso(),
    }
    const reviewRef = await col.reviews().add(reviewData)

    // Mark booking reviewed
    await col.bookings().doc(parsed.data.bookingId).update({ reviewSubmitted: true })

    // Recalculate tutor average rating
    const allReviewsSnap = await col.reviews()
      .where('tutorId', '==', params.id)
      .where('isVisible', '==', true)
      .get()
    const ratings = allReviewsSnap.docs.map((d) => (d.data() as { rating: number }).rating)
    const avg = ratings.reduce((s, r) => s + r, 0) / ratings.length
    await col.tutorProfiles().doc(params.id).update({
      'stats.averageRating': Math.round(avg * 10) / 10,
      'stats.totalReviews':  ratings.length,
    })

    return NextResponse.json({ success: true, data: { id: reviewRef.id, ...reviewData } }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
