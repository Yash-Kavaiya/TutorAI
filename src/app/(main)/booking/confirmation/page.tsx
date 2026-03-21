import { CheckCircle, Calendar, MessageCircle, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function BookingConfirmationPage() {
  return (
    <div className="container-main py-16 max-w-lg text-center">
      <div className="mb-6">
        <CheckCircle className="h-20 w-20 text-green-500 mx-auto" aria-hidden="true" />
      </div>

      <h1 className="text-3xl font-bold text-neutral-800 mb-3">Booking Requested!</h1>
      <p className="text-neutral-500 mb-8">
        Your session request has been sent to the tutor. You&apos;ll receive a confirmation once they accept.
      </p>

      <Card className="mb-8 text-left">
        <CardContent className="p-5 space-y-3">
          <h2 className="font-semibold text-neutral-800 mb-3">What happens next?</h2>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</div>
            <p className="text-sm text-neutral-600">The tutor reviews your request and confirms availability</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</div>
            <p className="text-sm text-neutral-600">You&apos;ll receive a confirmation email with meeting details</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</div>
            <p className="text-sm text-neutral-600">Payment is processed only after the tutor confirms</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button asChild>
          <Link href="/dashboard/student/bookings">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            View My Bookings
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/ai-assistant">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Get AI Homework Help
          </Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/tutors">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Browse Tutors
          </Link>
        </Button>
      </div>
    </div>
  )
}
