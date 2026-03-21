export type { IUser } from '@/models/User'
export type { ITutorProfile } from '@/models/TutorProfile'
export type { IBooking } from '@/models/Booking'
export type { IReview } from '@/models/Review'
export type { ILessonPlan } from '@/models/LessonPlan'

export interface TutorCardData {
  id: string
  name: string
  avatar?: string
  headline: string
  subjects: string[]
  hourlyRate: number
  stats: {
    averageRating: number
    totalReviews: number
    totalSessions: number
  }
  location: {
    city: string
    state: string
    teachingMode: 'in-person' | 'online' | 'both'
  }
  trialSessionFree: boolean
  isFeatured: boolean
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
