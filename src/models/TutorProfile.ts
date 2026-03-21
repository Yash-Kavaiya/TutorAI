import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITutorProfile extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  headline: string
  bio: string
  subjects: string[]
  educationLevel?: 'bachelor' | 'master' | 'phd' | 'other'
  education: {
    institution: string
    degree: string
    field: string
    year?: number
  }[]
  certifications: {
    name: string
    issuer?: string
    year?: number
    url?: string
  }[]
  location: {
    city: string
    state: string
    country: string
    coordinates?: {
      type: 'Point'
      coordinates: [number, number]
    }
    timezone: string
    teachingMode: 'in-person' | 'online' | 'both'
  }
  hourlyRate: number
  sessionDurations: number[]
  trialSessionFree: boolean
  availability: {
    dayOfWeek: number
    startTime: string
    endTime: string
  }[]
  stats: {
    averageRating: number
    totalReviews: number
    totalSessions: number
    responseRate: number
    responseTime: number
  }
  tags: string[]
  aiSummary?: string
  isApproved: boolean
  isAvailable: boolean
  isFeatured: boolean
  profileViews: number
  createdAt: Date
  updatedAt: Date
}

const TutorProfileSchema = new Schema<ITutorProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    headline: { type: String, required: true, trim: true, maxlength: 200 },
    bio: { type: String, required: true, maxlength: 5000 },
    subjects: [{ type: String, required: true }],
    educationLevel: { type: String, enum: ['bachelor', 'master', 'phd', 'other'] },
    education: [
      {
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        field: { type: String, required: true },
        year: { type: Number },
      },
    ],
    certifications: [
      {
        name: { type: String, required: true },
        issuer: { type: String },
        year: { type: Number },
        url: { type: String },
      },
    ],
    location: {
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, default: 'US' },
      coordinates: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number] },
      },
      timezone: { type: String, default: 'America/New_York' },
      teachingMode: {
        type: String,
        enum: ['in-person', 'online', 'both'],
        default: 'both',
      },
    },
    hourlyRate: { type: Number, required: true, min: 0 },
    sessionDurations: { type: [Number], default: [60] },
    trialSessionFree: { type: Boolean, default: false },
    availability: [
      {
        dayOfWeek: { type: Number, min: 0, max: 6 },
        startTime: { type: String },
        endTime: { type: String },
      },
    ],
    stats: {
      averageRating: { type: Number, default: 0, min: 0, max: 5 },
      totalReviews: { type: Number, default: 0 },
      totalSessions: { type: Number, default: 0 },
      responseRate: { type: Number, default: 100 },
      responseTime: { type: Number, default: 60 },
    },
    tags: [{ type: String }],
    aiSummary: { type: String },
    isApproved: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    profileViews: { type: Number, default: 0 },
  },
  { timestamps: true }
)

// userId unique index already created by `unique: true` above
TutorProfileSchema.index({ subjects: 1 })
TutorProfileSchema.index({ 'location.coordinates': '2dsphere' }, { sparse: true })
TutorProfileSchema.index({ 'stats.averageRating': -1 })
TutorProfileSchema.index({ hourlyRate: 1 })
TutorProfileSchema.index({ isApproved: 1, isAvailable: 1 })
TutorProfileSchema.index({ isFeatured: 1 })

const TutorProfile: Model<ITutorProfile> =
  mongoose.models.TutorProfile ||
  mongoose.model<ITutorProfile>('TutorProfile', TutorProfileSchema)

export default TutorProfile
