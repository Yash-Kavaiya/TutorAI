import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId
  studentId: mongoose.Types.ObjectId
  tutorId: mongoose.Types.ObjectId
  subject: string
  sessionDate: Date
  duration: number
  sessionType: 'online' | 'in-person'
  meetingLink?: string
  notes?: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'
  cancelledBy?: mongoose.Types.ObjectId
  cancellationReason?: string
  payment: {
    amount: number
    currency: string
    stripePaymentIntentId?: string
    stripeStatus?: string
    paidAt?: Date
  }
  reviewSubmitted: boolean
  createdAt: Date
  updatedAt: Date
}

const BookingSchema = new Schema<IBooking>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tutorId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true },
    subject: { type: String, required: true },
    sessionDate: { type: Date, required: true },
    duration: { type: Number, required: true, enum: [30, 60, 90] },
    sessionType: { type: String, enum: ['online', 'in-person'], default: 'online' },
    meetingLink: { type: String },
    notes: { type: String, maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'],
      default: 'pending',
    },
    cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' },
    cancellationReason: { type: String },
    payment: {
      amount: { type: Number, required: true },
      currency: { type: String, default: 'usd' },
      stripePaymentIntentId: { type: String },
      stripeStatus: { type: String },
      paidAt: { type: Date },
    },
    reviewSubmitted: { type: Boolean, default: false },
  },
  { timestamps: true }
)

BookingSchema.index({ studentId: 1, sessionDate: -1 })
BookingSchema.index({ tutorId: 1, sessionDate: -1 })
BookingSchema.index({ status: 1 })
BookingSchema.index({ 'payment.stripePaymentIntentId': 1 }, { sparse: true })

const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema)

export default Booking
