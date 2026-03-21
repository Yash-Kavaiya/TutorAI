import { z } from 'zod'

const educationSchema = z.object({
  institution: z.string().min(1).max(200),
  degree: z.string().min(1).max(100),
  field: z.string().min(1).max(100),
  year: z.number().int().min(1950).max(new Date().getFullYear()).optional(),
})

const certificationSchema = z.object({
  name: z.string().min(1).max(200),
  issuer: z.string().max(200).optional(),
  year: z.number().int().min(1990).max(new Date().getFullYear()).optional(),
  url: z.string().url().optional(),
})

const availabilitySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
})

export const createTutorProfileSchema = z.object({
  headline: z.string().min(10, 'Headline must be at least 10 characters').max(200),
  bio: z.string().min(100, 'Bio must be at least 100 characters').max(5000),
  subjects: z.array(z.string().min(1)).min(1, 'At least one subject required').max(20),
  educationLevel: z.enum(['bachelor', 'master', 'phd', 'other']).optional(),
  education: z.array(educationSchema).max(10),
  certifications: z.array(certificationSchema).max(20).optional(),
  location: z.object({
    city: z.string().min(1).max(100),
    state: z.string().length(2, 'Use 2-letter state code'),
    country: z.string().default('US'),
    timezone: z.string().default('America/New_York'),
    teachingMode: z.enum(['in-person', 'online', 'both']).default('both'),
  }),
  hourlyRate: z
    .number()
    .int()
    .min(1500, 'Minimum rate is $15/hr')
    .max(50000, 'Maximum rate is $500/hr'),
  sessionDurations: z.array(z.number().int().refine((d) => [30, 60, 90].includes(d))).min(1),
  trialSessionFree: z.boolean().default(false),
  availability: z.array(availabilitySchema).max(14),
  tags: z.array(z.string()).max(20).optional(),
})

export const updateTutorProfileSchema = createTutorProfileSchema.partial()

export const tutorSearchSchema = z.object({
  q: z.string().max(200).optional(),
  subject: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  state: z.string().length(2).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().max(100000).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  mode: z.enum(['in-person', 'online', 'both']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  sort: z
    .enum(['rating', 'price_asc', 'price_desc', 'reviews', 'newest'])
    .default('rating'),
})

export type CreateTutorProfileInput = z.infer<typeof createTutorProfileSchema>
export type UpdateTutorProfileInput = z.infer<typeof updateTutorProfileSchema>
export type TutorSearchInput = z.infer<typeof tutorSearchSchema>
