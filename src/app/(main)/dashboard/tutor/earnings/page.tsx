import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { DollarSign, TrendingUp, Users, Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { col, fromDoc, fromDocs } from '@/lib/firebase/db'
import { formatCurrency } from '@/lib/utils/formatters'

export default async function TutorEarningsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const profileSnap = await col.tutorProfiles().doc(session.user.id).get()
  const profile = fromDoc(profileSnap) as Record<string, unknown> | null
  if (!profile) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold mb-2">No profile found</h2>
        <p className="text-neutral-500">Create your tutor profile to start earning.</p>
      </div>
    )
  }

  const completedSnap = await col.bookings()
    .where('tutorId', '==', session.user.id)
    .where('status', '==', 'completed')
    .orderBy('sessionDate', 'desc')
    .limit(10)
    .get()
  const completedBookings = fromDocs(completedSnap) as Record<string, unknown>[]

  const total = completedBookings.reduce((s, b) => {
    const payment = b.payment as Record<string, unknown> | undefined
    return s + ((payment?.amount as number) || 0)
  }, 0)

  const thisMonthStart = new Date()
  thisMonthStart.setDate(1)
  thisMonthStart.setHours(0, 0, 0, 0)

  const monthTotal = completedBookings
    .filter((b) => new Date(b.sessionDate as string) >= thisMonthStart)
    .reduce((s, b) => {
      const payment = b.payment as Record<string, unknown> | undefined
      return s + ((payment?.amount as number) || 0)
    }, 0)

  const profileStats = (profile.stats as Record<string, unknown>) || {}
  const stats = [
    { label: 'Total Earned', value: formatCurrency(total), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'This Month', value: formatCurrency(monthTotal), icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Total Sessions', value: (profileStats.totalSessions as number) || 0, icon: Users, color: 'text-secondary', bg: 'bg-secondary/10' },
    { label: 'Avg. Rating', value: `${((profileStats.averageRating as number) || 0).toFixed(1)} ★`, icon: Star, color: 'text-accent-dark', bg: 'bg-accent/20' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-800">Earnings</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-neutral-800">{stat.value}</div>
              <div className="text-xs text-neutral-500 mt-0.5">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Completed Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {completedBookings.length === 0 ? (
            <p className="text-neutral-500 text-sm py-4 text-center">No completed sessions yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {completedBookings.map((b, i) => {
                const payment = b.payment as Record<string, unknown> | undefined
                return (
                  <div key={String(b.id || i)} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-neutral-800">{b.subject as string}</p>
                      <p className="text-xs text-neutral-400">
                        {new Date(b.sessionDate as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} ·{' '}
                        {(b.studentName as string) || 'Student'} · {b.duration as number} min
                      </p>
                    </div>
                    <div className="text-sm font-bold text-green-600">
                      +{formatCurrency((payment?.amount as number) || 0)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
