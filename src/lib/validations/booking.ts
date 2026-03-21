import { z } from 'zod'

export const createBookingSchema = z.object({
  tutorId: z.string().min(1),
  subject: z.string().min(1).max(100),
  sessionDate: z.string().datetime(),
  duration: z.number().int().refine((d) => [30, 60, 90].includes(d), {
    message: 'Duration must be 30, 60, or 90 minutes',
  }),
  sessionType: z.enum(['online', 'in-person']).default('online'),
  notes: z.string().max(1000).optional(),
})

export const updateBookingSchema = z.object({
  status: z
    .enum(['confirmed', 'completed', 'cancelled', 'no-show'])
    .optional(),
  meetingLink: z.string().url().optional(),
  cancellationReason: z.string().max(500).optional(),
})

export type CreateBookingInput = z.infer<typeof createBookingSchema>
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>
