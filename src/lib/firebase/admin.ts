import { getApps, initializeApp, cert, App } from 'firebase-admin/app'
import { getAuth, Auth } from 'firebase-admin/auth'
import { getFirestore, Firestore } from 'firebase-admin/firestore'

function getAdminApp(): App {
  if (getApps().length > 0) return getApps()[0]

  const projectId   = process.env.FIREBASE_ADMIN_PROJECT_ID
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL
  const privateKey  = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Missing Firebase Admin credentials. Set FIREBASE_ADMIN_PROJECT_ID, ' +
      'FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY in .env.local'
    )
  }

  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) })
}

// Lazy singletons — not initialized until first use (safe during Next.js build)
let _auth: Auth | undefined
let _db: Firestore | undefined

function lazyAuth(): Auth {
  if (!_auth) _auth = getAuth(getAdminApp())
  return _auth
}

function lazyDb(): Firestore {
  if (!_db) _db = getFirestore(getAdminApp())
  return _db
}

function lazyProxy<T extends object>(getter: () => T): T {
  return new Proxy({} as T, {
    get(_t, prop) {
      const instance = getter()
      const value = Reflect.get(instance, prop)
      return typeof value === 'function' ? (value as Function).bind(instance) : value
    },
  })
}

export const adminAuth: Auth     = lazyProxy(lazyAuth)
export const adminDb:   Firestore = lazyProxy(lazyDb)
