import { redirect } from 'next/navigation'
import { auth } from '@/auth'

export default async function DashboardRedirect() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (session.user.role === 'tutor') redirect('/dashboard/tutor')
  redirect('/dashboard/student')
}
