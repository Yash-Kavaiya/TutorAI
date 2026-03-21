import { z } from 'zod'

export const createTaskSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters').max(200),
  description: z.string().min(30, 'Description must be at least 30 characters').max(5000),
  subject: z.string().min(1).max(100),
  type: z.enum(['homework', 'lesson', 'lecture', 'session']),
  level: z.enum(['elementary', 'middle', 'high', 'college', 'adult']).default('high'),
  coinBudget: z.number().int().min(5, 'Minimum budget is 5 coins').max(5000),
  deadline: z.string().datetime().optional(),
  tags: z.array(z.string().max(30)).max(10).default([]),
})

export const updateTaskSchema = z.object({
  title: z.string().min(10).max(200).optional(),
  description: z.string().min(30).max(5000).optional(),
  coinBudget: z.number().int().min(5).max(5000).optional(),
  deadline: z.string().datetime().optional().nullable(),
  status: z.enum(['cancelled']).optional(), // students can only cancel
})

export const taskSearchSchema = z.object({
  type: z.enum(['homework', 'lesson', 'lecture', 'session']).optional(),
  subject: z.string().max(100).optional(),
  level: z.enum(['elementary', 'middle', 'high', 'college', 'adult']).optional(),
  status: z.enum(['open', 'in-progress', 'completed', 'cancelled', 'expired']).default('open'),
  minBudget: z.coerce.number().int().min(0).optional(),
  maxBudget: z.coerce.number().int().optional(),
  sort: z.enum(['newest', 'budget_high', 'budget_low', 'deadline']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
})

export const createApplicationSchema = z.object({
  message: z.string().min(20, 'Message must be at least 20 characters').max(2000),
  proposedCoins: z.number().int().min(1),
  estimatedDuration: z.number().int().min(15).max(480).default(60),
})

export const updateApplicationSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'withdrawn']),
})

export const purchaseCoinsSchema = z.object({
  packageId: z.enum(['starter', 'basic', 'pro', 'elite']),
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type TaskSearchInput = z.infer<typeof taskSearchSchema>
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>
