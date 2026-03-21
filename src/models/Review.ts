import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IReview extends Document {
  _id: mongoose.Types.ObjectId
  bookingId: mongoose.Types.ObjectId
  studentId: mongoose.Types.ObjectId
  tutorId: mongoose.Types.ObjectId
  rating: number
  title?: string
  body: string
  subRatings?: {
    communication?: number
    expertise?: number
    punctuality?: number
    helpfulness?: number
  }
  isVerified: boolean
  isVisible: boolean
  helpfulVotes: number
  tutorResponse?: {
    body: string
    respondedAt: Date
  }
  createdAt: Date
  updatedAt: Date
}

const ReviewSchema = new Schema<IReview>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tutorId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, maxlength: 100 },
    body: { type: String, required: true, maxlength: 2000 },
    subRatings: {
      communication: { type: Number, min: 1, max: 5 },
      expertise: { type: Number, min: 1, max: 5 },
      punctuality: { type: Number, min: 1, max: 5 },
      helpfulness: { type: Number, min: 1, max: 5 },
    },
    isVerified: { type: Boolean, default: true },
    isVisible: { type: Boolean, default: true },
    helpfulVotes: { type: Number, default: 0 },
    tutorResponse: {
      body: { type: String, maxlength: 1000 },
      respondedAt: { type: Date },
    },
  },
  { timestamps: true }
)

// bookingId unique index already created by `unique: true` above
ReviewSchema.index({ tutorId: 1, createdAt: -1 })
ReviewSchema.index({ studentId: 1 })
ReviewSchema.index({ rating: -1 })

const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema)

export default Review
