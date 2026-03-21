import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import Link from 'next/link'
import { Calendar, Sparkles, BookOpen, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function StudentDashboard() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const firstName = session.user.name?.split(' ')[0] || 'there'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">Welcome back, {firstName}!</h1>
        <p className="text-neutral-500 mt-1">Here&apos;s what&apos;s happening with your learning.</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-2 border-primary/20 hover:border-primary transition-colors card-hover">
          <CardContent className="p-5">
            <BookOpen className="h-8 w-8 text-primary mb-3" aria-hidden="true" />
            <h3 className="font-semibold text-neutral-800 mb-1">Find a Tutor</h3>
            <p className="text-sm text-neutral-500 mb-3">Browse 10,000+ expert tutors</p>
            <Button size="sm" asChild>
              <Link href="/tutors">
                Search <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 border-secondary/20 hover:border-secondary transition-colors card-hover">
          <CardContent className="p-5">
            <Sparkles className="h-8 w-8 text-secondary mb-3" aria-hidden="true" />
            <h3 className="font-semibold text-neutral-800 mb-1">AI Homework Help</h3>
            <p className="text-sm text-neutral-500 mb-3">Get instant answers 24/7</p>
            <Button size="sm" variant="destructive" asChild>
              <Link href="/ai-assistant">
                Ask AI <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 border-accent/30 hover:border-accent transition-colors card-hover">
          <CardContent className="p-5">
            <Calendar className="h-8 w-8 text-accent-dark mb-3" aria-hidden="true" />
            <h3 className="font-semibold text-neutral-800 mb-1">My Bookings</h3>
            <p className="text-sm text-neutral-500 mb-3">View upcoming sessions</p>
            <Button size="sm" variant="accent" asChild>
              <Link href="/dashboard/student/bookings">
                View <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* AI Tools card */}
      <Card className="gradient-hero text-white">
        <CardContent className="p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold mb-1">Try AI Lesson Planner</h2>
            <p className="text-white/80 text-sm">
              Generate a personalized lesson plan for any subject in seconds.
            </p>
          </div>
          <Button variant="accent" className="shrink-0" asChild>
            <Link href="/dashboard/student/ai-tools">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Generate Plan
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
