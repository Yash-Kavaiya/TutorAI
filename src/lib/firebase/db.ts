import { adminDb } from './admin'
import type { DocumentSnapshot, QuerySnapshot } from 'firebase-admin/firestore'

// Typed collection references
export const col = {
  users:            () => adminDb.collection('users'),
  tutorProfiles:    () => adminDb.collection('tutorProfiles'),
  bookings:         () => adminDb.collection('bookings'),
  reviews:          () => adminDb.collection('reviews'),
  lessonPlans:      () => adminDb.collection('lessonPlans'),
  tasks:            () => adminDb.collection('tasks'),
  taskApplications: () => adminDb.collection('taskApplications'),
  coinWallets:      () => adminDb.collection('coinWallets'),
  coinTransactions: () => adminDb.collection('coinTransactions'),
}

export type DocData<T> = T & { id: string }

export function fromDoc<T>(doc: DocumentSnapshot): DocData<T> | null {
  if (!doc.exists) return null
  return { id: doc.id, ...(doc.data() as T) }
}

export function fromDocs<T>(snapshot: QuerySnapshot): DocData<T>[] {
  return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as T) }))
}

export function nowIso() {
  return new Date().toISOString()
}

export { adminDb }
