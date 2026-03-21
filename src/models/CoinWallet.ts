import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ICoinWallet extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  balance: number
  escrowBalance: number // coins locked in open tasks
  totalEarned: number
  totalSpent: number
  totalEscrowed: number
  createdAt: Date
  updatedAt: Date
}

const CoinWalletSchema = new Schema<ICoinWallet>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balance: { type: Number, default: 0, min: 0 },
    escrowBalance: { type: Number, default: 0, min: 0 },
    totalEarned: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    totalEscrowed: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const CoinWallet: Model<ICoinWallet> =
  mongoose.models.CoinWallet ||
  mongoose.model<ICoinWallet>('CoinWallet', CoinWalletSchema)

export default CoinWallet
