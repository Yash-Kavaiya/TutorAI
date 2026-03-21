import { z } from 'zod'

export const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(4000),
})

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(20),
})

export const lessonPlanSchema = z.object({
  subject: z.string().min(1).max(100),
  topic: z.string().min(1).max(200),
  studentLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  duration: z.number().int().min(30).max(180),
  learningObjectives: z.array(z.string().min(1).max(200)).min(1).max(10),
  specialNeeds: z.string().max(500).optional(),
  save: z.boolean().default(false),
  title: z.string().max(200).optional(),
})

export const aiMatchSchema = z.object({
  query: z.string().min(10, 'Please describe what you need help with').max(500),
  subject: z.string().max(100).optional(),
})

export type ChatRequest = z.infer<typeof chatRequestSchema>
export type LessonPlanInput = z.infer<typeof lessonPlanSchema>
export type AIMatchInput = z.infer<typeof aiMatchSchema>
