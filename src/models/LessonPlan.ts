import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ILessonPlan extends Document {
  _id: mongoose.Types.ObjectId
  studentId: mongoose.Types.ObjectId
  tutorId?: mongoose.Types.ObjectId
  bookingId?: mongoose.Types.ObjectId
  subject: string
  topic: string
  studentLevel: 'beginner' | 'intermediate' | 'advanced'
  duration: number
  learningObjectives: string[]
  specialNeeds?: string
  generatedPlan: {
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
    homework?: string
    resources: {
      title: string
      url?: string
      type: 'video' | 'article' | 'practice' | 'other'
    }[]
    teachingTips?: string
  }
  modelUsed: string
  promptTokens?: number
  completionTokens?: number
  isSaved: boolean
  title?: string
  createdAt: Date
  updatedAt: Date
}

const LessonPlanSchema = new Schema<ILessonPlan>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tutorId: { type: Schema.Types.ObjectId, ref: 'TutorProfile' },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    studentLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
    },
    duration: { type: Number, required: true },
    learningObjectives: [{ type: String }],
    specialNeeds: { type: String },
    generatedPlan: {
      title: { type: String, required: true },
      overview: { type: String, required: true },
      objectives: [{ type: String }],
      sections: [
        {
          sectionTitle: { type: String },
          duration: { type: Number },
          activities: [{ type: String }],
          materials: [{ type: String }],
          assessmentIdeas: [{ type: String }],
        },
      ],
      homework: { type: String },
      resources: [
        {
          title: { type: String },
          url: { type: String },
          type: {
            type: String,
            enum: ['video', 'article', 'practice', 'other'],
            default: 'other',
          },
        },
      ],
      teachingTips: { type: String },
    },
    modelUsed: { type: String, default: 'claude-sonnet-4-6' },
    promptTokens: { type: Number },
    completionTokens: { type: Number },
    isSaved: { type: Boolean, default: false },
    title: { type: String },
  },
  { timestamps: true }
)

LessonPlanSchema.index({ studentId: 1, createdAt: -1 })
LessonPlanSchema.index({ tutorId: 1 })
LessonPlanSchema.index({ subject: 1 })

const LessonPlan: Model<ILessonPlan> =
  mongoose.models.LessonPlan || mongoose.model<ILessonPlan>('LessonPlan', LessonPlanSchema)

export default LessonPlan
