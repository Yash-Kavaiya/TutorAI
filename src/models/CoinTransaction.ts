import mongoose, { Schema, Document, Model } from 'mongoose'

export type CoinTxType =
  | 'welcome_bonus'   // new user signup bonus
  | 'purchase'        // student buys coins
  | 'task_escrow'     // coins locked when task posted
  | 'task_refund'     // coins returned if task cancelled/expired
  | 'task_earn'       // tutor earns coins on task completion
  | 'task_payment'    // student pays on task completion
  | 'application_fee' // small fee when tutor applies (optional)
  | 'withdrawal'      // tutor withdraws to real money
  | 'adjustment'      // admin manual adjustment

export interface ICoinTransaction extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  type: CoinTxType
  amount: number       // positive = credit, negative = debit
  balanceAfter: number
  referenceId?: mongoose.Types.ObjectId
  referenceType?: 'task' | 'booking' | 'system' | 'withdrawal'
  description: string
  createdAt: Date
}

const CoinTransactionSchema = new Schema<ICoinTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'welcome_bonus',
        'purchase',
        'task_escrow',
        'task_refund',
        'task_earn',
        'task_payment',
        'application_fee',
        'withdrawal',
        'adjustment',
      ],
      required: true,
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    referenceId: { type: Schema.Types.ObjectId },
    referenceType: {
      type: String,
      enum: ['task', 'booking', 'system', 'withdrawal'],
    },
    description: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true, versionKey: false }
)

CoinTransactionSchema.index({ userId: 1, createdAt: -1 })
CoinTransactionSchema.index({ referenceId: 1 })
CoinTransactionSchema.index({ type: 1 })

const CoinTransaction: Model<ICoinTransaction> =
  mongoose.models.CoinTransaction ||
  mongoose.model<ICoinTransaction>('CoinTransaction', CoinTransactionSchema)

export default CoinTransaction
