'use client'

import { useQuery } from '@tanstack/react-query'
import { Calendar, Clock, User, MapPin, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateTime, formatCurrency, formatDuration } from '@/lib/utils/formatters'
import Link from 'next/link'
import EmptyState from '@/components/shared/EmptyState'

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'

async function fetchBookings() {
  const res = await fetch('/api/bookings')
  if (!res.ok) return { data: [] }
  return res.json()
}

const statusConfig: Record<BookingStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'outline'; icon: React.ElementType }> = {
  pending: { label: 'Pending', variant: 'warning', icon: AlertCircle },
  confirmed: { label: 'Confirmed', variant: 'success', icon: CheckCircle },
  completed: { label: 'Completed', variant: 'default', icon: CheckCircle },
  cancelled: { label: 'Cancelled', variant: 'destructive', icon: XCircle },
  'no-show': { label: 'No Show', variant: 'destructive', icon: XCircle },
}

export default function StudentBookingsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['bookings'], queryFn: fetchBookings })
  const bookings = data?.data || []

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-40" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-800">My Bookings</h1>

      {bookings.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-16 w-16 text-neutral-200" />}
          title="No bookings yet"
          description="Find a tutor and book your first session!"
          action={{ label: 'Find a Tutor', href: '/tutors' }}
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: {
            _id: string;
            tutorId?: { userId?: { name?: string } };
            subject: string;
            sessionDate: string;
            duration: number;
            sessionType: string;
            status: BookingStatus;
            payment?: { amount: number };
            reviewSubmitted?: boolean;
          }) => {
            const status = statusConfig[booking.status] || statusConfig.pending
            return (
              <Card key={booking._id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-neutral-800">{booking.subject}</h3>
                        <Badge variant={status.variant}>
                          <status.icon className="h-3 w-3 mr-1" aria-hidden="true" />
                          {status.label}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-neutral-500">
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" aria-hidden="true" />
                          {booking.tutorId?.userId?.name || 'Tutor'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDateTime(booking.sessionDate)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDuration(booking.duration)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {booking.sessionType}
                        </span>
                      </div>
                    </div>

                    <div className="text-right space-y-2">
                      <div className="text-lg font-bold text-primary">
                        {formatCurrency(booking.payment?.amount || 0)}
                      </div>
                      {booking.status === 'completed' && !booking.reviewSubmitted && (
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/tutors/${booking.tutorId}?review=${booking._id}`}>
                            Leave Review
                          </Link>
                        </Button>
                      )}
                      {booking.status === 'pending' && (
                        <Button size="sm" variant="ghost" className="text-secondary">
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
