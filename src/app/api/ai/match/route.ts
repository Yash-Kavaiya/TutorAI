import { NextRequest, NextResponse } from 'next/server'
import { matchTutors } from '@/lib/ai/matching'
import { aiMatchSchema } from '@/lib/validations/ai'
import { col, fromDocs } from '@/lib/firebase/db'
import { rateLimit, getClientIp } from '@/lib/utils/rateLimit'

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const { success: rateLimitOk } = rateLimit(`ai-match:${ip}`, 10, 60_000)
  if (!rateLimitOk) {
    return NextResponse.json({ success: false, error: 'Too many requests. Please wait.' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const parsed = aiMatchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { query, subject } = parsed.data

    let dbQuery = col.tutorProfiles()
      .where('isApproved', '==', true)
      .where('isAvailable', '==', true)
    if (subject) dbQuery = dbQuery.where('subjects', 'array-contains', subject)

    const snap   = await dbQuery.orderBy('stats.averageRating', 'desc').limit(50).get()
    const tutors = fromDocs(snap) as Record<string, unknown>[]

    const tutorSummaries = tutors.map((t) => ({
      tutorId:    t.id as string,
      name:       (t.name as string) || 'Tutor',
      headline:   t.headline as string,
      bio:        t.bio as string,
      subjects:   t.subjects as string[],
      tags:       (t.tags as string[]) || [],
      hourlyRate: t.hourlyRate as number,
      stats:      (t.stats as { averageRating: number; totalReviews: number }) ?? { averageRating: 0, totalReviews: 0 },
      location:   t.location as { city: string; state: string; teachingMode: string },
    }))

    const matches = await matchTutors(query, tutorSummaries)

    // Hydrate with full tutor data
    const matchedTutors = matches.map((match) => {
      const tutor = tutors.find((t) => t.id === match.tutorId)
      return {
        ...match,
        tutor: tutor
          ? {
              id:           tutor.id,
              name:         tutor.name,
              image:        tutor.image,
              headline:     tutor.headline,
              subjects:     tutor.subjects,
              hourlyRate:   tutor.hourlyRate,
              stats:        tutor.stats,
              location:     tutor.location,
              isFeatured:   tutor.isFeatured,
            }
          : null,
      }
    }).filter((m) => m.tutor !== null)

    return NextResponse.json({ success: true, data: matchedTutors })
  } catch (err) {
    console.error('AI match error:', err)
    return NextResponse.json({ success: false, error: 'AI matching failed' }, { status: 500 })
  }
}
