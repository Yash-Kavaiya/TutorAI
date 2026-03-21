import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Lazy singletons — Firebase client SDK is NOT initialized at module load time.
// This prevents crashes during Next.js SSR/prerendering when env vars are absent.
// The SDK initializes the first time a property is accessed (always from the browser).
let _app:  FirebaseApp | undefined
let _auth: Auth        | undefined
let _db:   Firestore   | undefined

function getClientApp(): FirebaseApp {
  if (_app)                 return _app
  if (getApps().length > 0) return (_app = getApps()[0])
  return (_app = initializeApp(firebaseConfig))
}

function getClientAuth(): Auth {
  return (_auth ??= getAuth(getClientApp()))
}

function getClientDb(): Firestore {
  return (_db ??= getFirestore(getClientApp()))
}

function lazyProxy<T extends object>(getter: () => T): T {
  return new Proxy({} as T, {
    get(_t, prop) {
      const instance = getter()
      const value = Reflect.get(instance, prop)
      return typeof value === 'function' ? (value as (...a: unknown[]) => unknown).bind(instance) : value
    },
  })
}

export const clientAuth: Auth      = lazyProxy(getClientAuth)
export const clientDb:   Firestore = lazyProxy(getClientDb)
export default lazyProxy(getClientApp) as FirebaseApp
