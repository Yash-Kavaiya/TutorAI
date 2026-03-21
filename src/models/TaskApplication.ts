import mongoose, { Schema, Document, Model } from 'mongoose'

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn'

export interface ITaskApplication extends Document {
  _id: mongoose.Types.ObjectId
  taskId: mongoose.Types.ObjectId
  tutorId: mongoose.Types.ObjectId
  message: string
  proposedCoins: number
  estimatedDuration: number // minutes
  status: ApplicationStatus
  createdAt: Date
  updatedAt: Date
}

const TaskApplicationSchema = new Schema<ITaskApplication>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
    tutorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, maxlength: 2000 },
    proposedCoins: { type: Number, required: true, min: 1 },
    estimatedDuration: { type: Number, default: 60 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
  },
  { timestamps: true }
)

TaskApplicationSchema.index({ taskId: 1, tutorId: 1 }, { unique: true })
TaskApplicationSchema.index({ tutorId: 1, createdAt: -1 })
TaskApplicationSchema.index({ taskId: 1, status: 1 })

const TaskApplication: Model<ITaskApplication> =
  mongoose.models.TaskApplication ||
  mongoose.model<ITaskApplication>('TaskApplication', TaskApplicationSchema)

export default TaskApplication
