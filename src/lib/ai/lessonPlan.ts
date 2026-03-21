import { getAnthropic, AI_MODEL } from './client'
import { LESSON_PLAN_SYSTEM_PROMPT } from './prompts'
import type { LessonPlanInput } from '@/lib/validations/ai'

export interface GeneratedLessonPlan {
  title: string
  overview: string
  objectives: string[]
  sections: {
    sectionTitle: string
    duration: number
    activities: string[]
    materials: string[]
    assessmentIdeas: string[]
  }[]
  homework?: string | null
  resources: {
    title: string
    url?: string | null
    type: 'video' | 'article' | 'practice' | 'other'
  }[]
  teachingTips?: string
}

export async function generateLessonPlan(
  input: LessonPlanInput
): Promise<{ plan: GeneratedLessonPlan; promptTokens: number; completionTokens: number }> {
  const anthropic = getAnthropic()

  const prompt = `Generate a ${input.duration}-minute lesson plan for:

Subject: ${input.subject}
Topic: ${input.topic}
Student Level: ${input.studentLevel}
Learning Objectives: ${input.learningObjectives.join(', ')}
Special Considerations: ${input.specialNeeds || 'None'}

Create an engaging, well-structured plan that meets these objectives within the time limit.`

  const response = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    system: LESSON_PLAN_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = response.content[0]
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from AI')
  }

  let plan: GeneratedLessonPlan
  try {
    const cleaned = content.text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    plan = JSON.parse(cleaned)
  } catch {
    throw new Error('Failed to parse AI lesson plan response')
  }

  return {
    plan,
    promptTokens: response.usage.input_tokens,
    completionTokens: response.usage.output_tokens,
  }
}
