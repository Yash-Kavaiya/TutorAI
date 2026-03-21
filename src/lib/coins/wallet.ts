import { adminDb } from '@/lib/firebase/admin'
import { nowIso } from '@/lib/firebase/db'
import { FieldValue } from 'firebase-admin/firestore'

export interface CoinWallet {
  userId: string
  balance: number
  escrowBalance: number
  totalEarned: number
  totalSpent: number
  createdAt: string
  updatedAt: string
}

export interface CoinTransaction {
  id?: string
  userId: string
  type: string
  amount: number
  balanceAfter: number
  referenceId?: string | null
  referenceType?: string | null
  description: string
  createdAt: string
}

const walletsCol = () => adminDb.collection('coinWallets')
const txCol      = () => adminDb.collection('coinTransactions')

export async function getOrCreateWallet(userId: string): Promise<CoinWallet> {
  const ref  = walletsCol().doc(userId)
  const snap = await ref.get()
  if (snap.exists) return snap.data() as CoinWallet

  const wallet: CoinWallet = {
    userId,
    balance:       100,
    escrowBalance: 0,
    totalEarned:   100,
    totalSpent:    0,
    createdAt:     nowIso(),
    updatedAt:     nowIso(),
  }
  await ref.set(wallet)
  await txCol().add({
    userId,
    type:          'welcome_bonus',
    amount:        100,
    balanceAfter:  100,
    referenceType: 'system',
    description:   'Welcome bonus — 100 coins to get started!',
    createdAt:     nowIso(),
  })
  return wallet
}

export async function getWallet(userId: string): Promise<CoinWallet | null> {
  const snap = await walletsCol().doc(userId).get()
  return snap.exists ? (snap.data() as CoinWallet) : null
}

export async function getTransactions(userId: string, limitCount = 50): Promise<CoinTransaction[]> {
  const snap = await txCol()
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limitCount)
    .get()
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CoinTransaction)
}

export async function creditCoins(
  userId: string,
  amount: number,
  type: string,
  description: string,
  referenceId?: string,
  referenceType?: string,
): Promise<number> {
  return adminDb.runTransaction(async (tx) => {
    const ref  = walletsCol().doc(userId)
    const snap = await tx.get(ref)
    if (!snap.exists) throw new Error('Wallet not found')
    const wallet = snap.data() as CoinWallet
    const newBalance = wallet.balance + amount
    tx.update(ref, {
      balance:     newBalance,
      totalEarned: FieldValue.increment(amount),
      updatedAt:   nowIso(),
    })
    tx.create(txCol().doc(), {
      userId,
      type,
      amount,
      balanceAfter:  newBalance,
      referenceId:   referenceId ?? null,
      referenceType: referenceType ?? null,
      description,
      createdAt: nowIso(),
    })
    return newBalance
  })
}

export async function debitCoins(
  userId: string,
  amount: number,
  type: string,
  description: string,
  referenceId?: string,
  referenceType?: string,
): Promise<number> {
  return adminDb.runTransaction(async (tx) => {
    const ref  = walletsCol().doc(userId)
    const snap = await tx.get(ref)
    if (!snap.exists) throw new Error('Wallet not found')
    const wallet = snap.data() as CoinWallet
    if (wallet.balance < amount) throw new Error(`Insufficient coins. Have ${wallet.balance}, need ${amount}.`)
    const newBalance = wallet.balance - amount
    tx.update(ref, {
      balance:    newBalance,
      totalSpent: FieldValue.increment(amount),
      updatedAt:  nowIso(),
    })
    tx.create(txCol().doc(), {
      userId,
      type,
      amount: -amount,
      balanceAfter:  newBalance,
      referenceId:   referenceId ?? null,
      referenceType: referenceType ?? null,
      description,
      createdAt: nowIso(),
    })
    return newBalance
  })
}

export async function escrowCoins(userId: string, amount: number, taskId: string): Promise<void> {
  await adminDb.runTransaction(async (tx) => {
    const ref  = walletsCol().doc(userId)
    const snap = await tx.get(ref)
    if (!snap.exists) throw new Error('Wallet not found')
    const wallet = snap.data() as CoinWallet
    if (wallet.balance < amount) throw new Error(`Insufficient coins. Have ${wallet.balance}, need ${amount}.`)
    const newBalance = wallet.balance - amount
    tx.update(ref, {
      balance:       newBalance,
      escrowBalance: FieldValue.increment(amount),
      updatedAt:     nowIso(),
    })
    tx.create(txCol().doc(), {
      userId,
      type:          'task_escrow',
      amount:        -amount,
      balanceAfter:  newBalance,
      referenceId:   taskId,
      referenceType: 'task',
      description:   'Coins held in escrow for task',
      createdAt:     nowIso(),
    })
  })
}

export async function refundEscrow(userId: string, amount: number, taskId: string): Promise<void> {
  await adminDb.runTransaction(async (tx) => {
    const ref  = walletsCol().doc(userId)
    const snap = await tx.get(ref)
    if (!snap.exists) throw new Error('Wallet not found')
    const wallet = snap.data() as CoinWallet
    const newBalance = wallet.balance + amount
    tx.update(ref, {
      balance:       newBalance,
      escrowBalance: FieldValue.increment(-amount),
      updatedAt:     nowIso(),
    })
    tx.create(txCol().doc(), {
      userId,
      type:          'task_refund',
      amount,
      balanceAfter:  newBalance,
      referenceId:   taskId,
      referenceType: 'task',
      description:   'Escrow refunded — task cancelled or expired',
      createdAt:     nowIso(),
    })
  })
}

export async function settleTask(
  studentId: string,
  tutorId: string,
  amount: number,
  taskId: string,
): Promise<void> {
  await adminDb.runTransaction(async (tx) => {
    const studentRef = walletsCol().doc(studentId)
    const tutorRef   = walletsCol().doc(tutorId)
    const [studentSnap, tutorSnap] = await Promise.all([tx.get(studentRef), tx.get(tutorRef)])

    if (!studentSnap.exists) throw new Error('Student wallet not found')
    if (!tutorSnap.exists)   throw new Error('Tutor wallet not found')

    const studentWallet = studentSnap.data() as CoinWallet
    const tutorWallet   = tutorSnap.data() as CoinWallet

    // Release student escrow (balance stays same, just reduce escrow)
    tx.update(studentRef, {
      escrowBalance: FieldValue.increment(-amount),
      totalSpent:    FieldValue.increment(amount),
      updatedAt:     nowIso(),
    })
    tx.create(txCol().doc(), {
      userId:        studentId,
      type:          'task_payment',
      amount:        -amount,
      balanceAfter:  studentWallet.balance,
      referenceId:   taskId,
      referenceType: 'task',
      description:   'Payment released from escrow for completed task',
      createdAt:     nowIso(),
    })

    // Credit tutor
    const tutorNewBalance = tutorWallet.balance + amount
    tx.update(tutorRef, {
      balance:     tutorNewBalance,
      totalEarned: FieldValue.increment(amount),
      updatedAt:   nowIso(),
    })
    tx.create(txCol().doc(), {
      userId:        tutorId,
      type:          'task_earn',
      amount,
      balanceAfter:  tutorNewBalance,
      referenceId:   taskId,
      referenceType: 'task',
      description:   'Earned coins for completing task',
      createdAt:     nowIso(),
    })
  })
}
