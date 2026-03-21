'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth'
import { clientAuth } from '@/lib/firebase/client'
import { Eye, EyeOff, Mail, Lock, User, GraduationCap, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from '@/hooks/useToast'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName]               = useState('')
  const [email, setEmail]             = useState('')
  const [password, setPassword]       = useState('')
  const [role, setRole]               = useState<'student' | 'tutor'>('student')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]         = useState(false)
  const [gLoading, setGLoading]       = useState(false)

  async function createSession(idToken: string, userRole: string, userName: string) {
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, role: userRole, name: userName }),
    })
    if (!res.ok) throw new Error('Session creation failed')
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { toast({ title: 'Name is required', variant: 'destructive' }); return }
    if (password.length < 8) { toast({ title: 'Password must be at least 8 characters', variant: 'destructive' }); return }
    setLoading(true)
    try {
      const cred = await createUserWithEmailAndPassword(clientAuth, email, password)
      await updateProfile(cred.user, { displayName: name })
      const idToken = await cred.user.getIdToken()
      await createSession(idToken, role, name)
      toast({ title: 'Welcome to TutorAI!', description: 'Your account has been created.' })
      router.push(role === 'tutor' ? '/dashboard/tutor/profile' : '/dashboard/student')
    } catch (err: unknown) {
      const msg = (err as { message?: string }).message || 'Registration failed'
      toast({ title: 'Registration failed', description: msg.replace('Firebase: ', ''), variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setGLoading(true)
    try {
      const provider = new GoogleAuthProvider()
      const cred     = await signInWithPopup(clientAuth, provider)
      const idToken  = await cred.user.getIdToken()
      await createSession(idToken, role, cred.user.displayName || '')
      router.push('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { message?: string }).message || 'Google sign-up failed'
      toast({ title: 'Error', description: msg.replace('Firebase: ', ''), variant: 'destructive' })
    } finally {
      setGLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl">Create your account</CardTitle>
        <CardDescription>Join thousands of students and tutors on TutorAI</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Role selector */}
        <div className="grid grid-cols-2 gap-3">
          {([['student', 'I\'m a Student', GraduationCap], ['tutor', 'I\'m a Tutor', BookOpen]] as const).map(([r, label, Icon]) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                role === r ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/40'
              }`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>

        {/* Google */}
        <Button variant="outline" className="w-full gap-2" onClick={handleGoogle} loading={gLoading}>
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-neutral-400">Or sign up with email</span>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="name" className="text-sm font-medium">Full name</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Smith" className="pl-9" required />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="text-sm font-medium">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <Input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9" autoComplete="email" required />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="text-sm font-medium">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <Input id="reg-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" className="pl-9 pr-10" autoComplete="new-password" required />
              <button type="button" className="absolute right-3 top-2.5 text-neutral-400" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" loading={loading}>Create account</Button>
          <p className="text-center text-xs text-neutral-500">
            By signing up you agree to our <Link href="/terms" className="text-primary hover:underline">Terms</Link> and <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </p>
        </form>

        <p className="text-center text-sm text-neutral-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </CardContent>
    </Card>
  )
}
