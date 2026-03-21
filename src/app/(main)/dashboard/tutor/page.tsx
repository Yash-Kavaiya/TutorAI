import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import Link from 'next/link'
import { DollarSign, Users, Star, Calendar, ArrowRight, Edit } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { col, fromDoc } from '@/lib/firebase/db'

async function getTutorStats(userId: string) {
  const profileSnap = await col.tutorProfiles().doc(userId).get()
  const profile = fromDoc(profileSnap) as Record<string, unknown> | null
  if (!profile) return null

  const [pendingSnap, upcomingSnap] = await Promise.all([
    col.bookings().where('tutorId', '==', userId).where('status', '==', 'pending').get(),
    col.bookings().where('tutorId', '==', userId).where('status', '==', 'confirmed').get(),
  ])

  return { profile, pendingCount: pendingSnap.size, upcomingCount: upcomingSnap.size }
}

export default async function TutorDashboard() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (session.user.role !== 'tutor' && session.user.role !== 'admin') redirect('/dashboard/student')

  const stats = await getTutorStats(session.user.id)

  if (!stats?.profile) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-3">Complete Your Profile</h2>
        <p className="text-neutral-500 mb-6">Set up your tutor profile to start receiving bookings.</p>
        <Button asChild>
          <Link href="/dashboard/tutor/profile">
            <Edit className="h-4 w-4" aria-hidden="true" />
            Create Profile
          </Link>
        </Button>
      </div>
    )
  }

  const { profile, pendingCount, upcomingCount } = stats
  const stats_ = (profile.stats as Record<string, unknown>) || {}

  const statCards = [
    { label: 'Average Rating', value: `${((stats_.averageRating as number) || 0).toFixed(1)}/5`, icon: Star, color: 'text-accent-dark' },
    { label: 'Total Students', value: (stats_.totalSessions as number) || 0, icon: Users, color: 'text-primary' },
    { label: 'Pending Requests', value: pendingCount, icon: Calendar, color: 'text-secondary' },
    { label: 'Upcoming Sessions', value: upcomingCount, icon: Calendar, color: 'text-green-600' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">Tutor Dashboard</h1>
          <p className="text-neutral-500 mt-1">
            {profile.isAvailable ? '🟢 You\'re available for bookings' : '🔴 You\'re currently unavailable'}
          </p>

        </div>
        <Button variant="outline" asChild>
          <Link href="/dashboard/tutor/profile">
            <Edit className="h-4 w-4" aria-hidden="true" />
            Edit Profile
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <stat.icon className={`h-5 w-5 ${stat.color} mb-2`} aria-hidden="true" />
              <div className="text-2xl font-bold text-neutral-800">{stat.value}</div>
              <div className="text-xs text-neutral-500">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {pendingCount > 0 && (
        <Card className="border-2 border-secondary/20 bg-secondary/5">
          <CardContent className="p-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-neutral-800">
                You have {pendingCount} pending booking request{pendingCount > 1 ? 's' : ''}
              </h2>
              <p className="text-sm text-neutral-500">Respond quickly to maintain your response rate.</p>
            </div>
            <Button variant="destructive" asChild>
              <Link href="/dashboard/tutor/bookings">
                Review <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
