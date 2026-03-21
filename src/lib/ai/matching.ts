import { getAnthropic, AI_MODEL } from './client'
import { TUTOR_MATCHING_SYSTEM_PROMPT } from './prompts'

interface TutorSummary {
  tutorId: string
  name: string
  headline: string
  bio: string
  subjects: string[]
  tags: string[]
  hourlyRate: number
  stats: {
    averageRating: number
    totalReviews: number
  }
  location: {
    city: string
    state: string
    teachingMode: string
  }
}

interface MatchResult {
  tutorId: string
  matchScore: number
  matchReason: string
}

export async function matchTutors(
  query: string,
  tutors: TutorSummary[]
): Promise<MatchResult[]> {
  if (tutors.length === 0) return []

  const anthropic = getAnthropic()
  const tutorSample = tutors.slice(0, 30)

  const tutorSummaries = tutorSample.map((t) => ({
    id: t.tutorId,
    name: t.name,
    headline: t.headline,
    subjects: t.subjects,
    tags: t.tags,
    rating: t.stats.averageRating,
    reviews: t.stats.totalReviews,
    rate: `$${(t.hourlyRate / 100).toFixed(0)}/hr`,
    location: `${t.location.city}, ${t.location.state} (${t.location.teachingMode})`,
    bio: t.bio.substring(0, 200) + (t.bio.length > 200 ? '...' : ''),
  }))

  const prompt = `Student's learning needs: "${query}"

Available tutors:
${JSON.stringify(tutorSummaries, null, 2)}`

  const response = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: 2048,
    system: TUTOR_MATCHING_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = response.content[0]
  if (content.type !== 'text') return []

  try {
    const cleaned = content.text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const results: MatchResult[] = JSON.parse(cleaned)
    return results.sort((a, b) => b.matchScore - a.matchScore)
  } catch {
    console.error('Failed to parse AI matching response')
    return []
  }
}
