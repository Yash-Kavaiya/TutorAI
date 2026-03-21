import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { generateLessonPlan } from '@/lib/ai/lessonPlan'
import { lessonPlanSchema } from '@/lib/validations/ai'
import { col, nowIso } from '@/lib/firebase/db'
import { rateLimit, getClientIp } from '@/lib/utils/rateLimit'
import { AI_MODEL } from '@/lib/ai/client'

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  const ip = getClientIp(request)
  const { success: rateLimitOk } = rateLimit(`ai-lesson:${session.user.id}:${ip}`, 5, 60_000)
  if (!rateLimitOk) {
    return NextResponse.json({ success: false, error: 'Too many lesson plan requests. Please wait.' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const parsed = lessonPlanSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { plan, promptTokens, completionTokens } = await generateLessonPlan(parsed.data)

    let savedId: string | null = null
    if (parsed.data.save) {
      const ref = await col.lessonPlans().add({
        studentId:          session.user.id,
        subject:            parsed.data.subject,
        topic:              parsed.data.topic,
        studentLevel:       parsed.data.studentLevel,
        duration:           parsed.data.duration,
        learningObjectives: parsed.data.learningObjectives,
        specialNeeds:       parsed.data.specialNeeds || null,
        generatedPlan:      plan,
        modelUsed:          AI_MODEL,
        promptTokens,
        completionTokens,
        isSaved:            true,
        title:              parsed.data.title || `${parsed.data.subject}: ${parsed.data.topic}`,
        createdAt:          nowIso(),
      })
      savedId = ref.id
    }

    return NextResponse.json({
      success: true,
      data: { plan, savedId },
    })
  } catch (err) {
    console.error('Lesson plan generation error:', err)
    return NextResponse.json({ success: false, error: 'Failed to generate lesson plan' }, { status: 500 })
  }
}
