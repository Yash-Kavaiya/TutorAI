import mongoose, { Schema, Document, Model } from 'mongoose'

export type TaskType = 'homework' | 'lesson' | 'lecture' | 'session'
export type TaskStatus = 'open' | 'in-progress' | 'completed' | 'cancelled' | 'expired'
export type TaskLevel = 'elementary' | 'middle' | 'high' | 'college' | 'adult'

export interface ITask extends Document {
  _id: mongoose.Types.ObjectId
  studentId: mongoose.Types.ObjectId
  title: string
  description: string
  subject: string
  type: TaskType
  level: TaskLevel
  coinBudget: number
  deadline?: Date
  status: TaskStatus
  acceptedApplicationId?: mongoose.Types.ObjectId
  acceptedTutorId?: mongoose.Types.ObjectId
  tags: string[]
  attachments: string[]
  applicantCount: number
  aiAssisted: boolean
  completedAt?: Date
  cancelledAt?: Date
  createdAt: Date
  updatedAt: Date
}

const TaskSchema = new Schema<ITask>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 5000 },
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    type: {
      type: String,
      enum: ['homework', 'lesson', 'lecture', 'session'],
      required: true,
    },
    level: {
      type: String,
      enum: ['elementary', 'middle', 'high', 'college', 'adult'],
      default: 'high',
    },
    coinBudget: { type: Number, required: true, min: 1 },
    deadline: { type: Date },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'cancelled', 'expired'],
      default: 'open',
    },
    acceptedApplicationId: { type: Schema.Types.ObjectId, ref: 'TaskApplication' },
    acceptedTutorId: { type: Schema.Types.ObjectId, ref: 'User' },
    tags: [{ type: String }],
    attachments: [{ type: String }],
    applicantCount: { type: Number, default: 0 },
    aiAssisted: { type: Boolean, default: false },
    completedAt: { type: Date },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
)

TaskSchema.index({ studentId: 1, createdAt: -1 })
TaskSchema.index({ status: 1, type: 1, subject: 1 })
TaskSchema.index({ coinBudget: 1 })
TaskSchema.index({ deadline: 1 })
TaskSchema.index({ createdAt: -1 })

const Task: Model<ITask> =
  mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema)

export default Task
