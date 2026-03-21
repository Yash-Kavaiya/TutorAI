import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  email: string
  passwordHash?: string
  name: string
  avatar?: string
  role: 'student' | 'tutor' | 'admin'
  phone?: string
  emailVerified: boolean
  oauthProvider?: string
  oauthId?: string
  isActive: boolean
  studentProfile?: {
    gradeLevel?: 'elementary' | 'middle' | 'high' | 'college' | 'adult'
    subjects?: string[]
    learningGoals?: string
  }
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    name: { type: String, required: true, trim: true },
    avatar: { type: String },
    role: { type: String, enum: ['student', 'tutor', 'admin'], default: 'student' },
    phone: { type: String },
    emailVerified: { type: Boolean, default: false },
    oauthProvider: { type: String },
    oauthId: { type: String },
    isActive: { type: Boolean, default: true },
    studentProfile: {
      gradeLevel: {
        type: String,
        enum: ['elementary', 'middle', 'high', 'college', 'adult'],
      },
      subjects: [{ type: String }],
      learningGoals: { type: String },
    },
  },
  { timestamps: true }
)

// email unique index is already created by `unique: true` above
UserSchema.index({ role: 1 })
UserSchema.index({ createdAt: -1 })

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)

export default User
