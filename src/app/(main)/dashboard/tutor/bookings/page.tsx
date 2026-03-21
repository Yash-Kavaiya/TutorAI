'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Calendar, Clock, User, CheckCircle, XCircle, AlertCircle, Video } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { formatDateTime, formatCurrency, formatDuration } from '@/lib/utils/formatters'
import EmptyState from '@/components/shared/EmptyState'
import { toast } from '@/hooks/useToast'

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'

const statusConfig: Record<BookingStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'outline'; icon: React.ElementType }> = {
  pending: { label: 'Pending', variant: 'warning', icon: AlertCircle },
  confirmed: { label: 'Confirmed', variant: 'success', icon: CheckCircle },
  completed: { label: 'Completed', variant: 'default', icon: CheckCircle },
  cancelled: { label: 'Cancelled', variant: 'destructive', icon: XCircle },
  'no-show': { label: 'No Show', variant: 'destructive', icon: XCircle },
}

async function fetchBookings(status?: string) {
  const params = status ? `?status=${status}` : ''
  const res = await fetch(`/api/bookings${params}`)
  if (!res.ok) return { data: [] }
  return res.json()
}

async function updateBooking(id: string, data: { status?: string; meetingLink?: string; cancellationReason?: string }) {
  const res = await fetch(`/api/bookings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const json = await res.json()
    throw new Error(json.error)
  }
  return res.json()
}

export default function TutorBookingsPage() {
  const [filter, setFilter] = useState<string>('')
  const [meetingLink, setMeetingLink] = useState<Record<string, string>>({})
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['tutor-bookings', filter],
    queryFn: () => fetchBookings(filter || undefined),
  })

  const mutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateBooking>[1] }) =>
      updateBooking(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutor-bookings'] })
      toast({ title: 'Booking updated successfully' })
    },
    onError: (err: Error) => {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' })
    },
  })

  const bookings = data?.data || []

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-40" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-36 w-full rounded-xl" />)}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-neutral-800">Session Requests</h1>
        <div className="flex gap-2 flex-wrap">
          {(['', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                filter === s
                  ? 'bg-primary text-white border-primary'
                  : 'border-border text-neutral-600 hover:border-primary'
              }`}
            >
              {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-16 w-16 text-neutral-200" />}
          title="No bookings yet"
          description="When students book sessions with you, they will appear here."
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: {
            _id: string;
            studentId?: { name?: string; avatar?: string; email?: string };
            subject: string;
            sessionDate: string;
            duration: number;
            sessionType: string;
            status: BookingStatus;
            payment?: { amount: number };
            notes?: string;
            meetingLink?: string;
          }) => {
            const status = statusConfig[booking.status] || statusConfig.pending
            const isPending = booking.status === 'pending'
            const isConfirmed = booking.status === 'confirmed'

            return (
              <Card key={booking._id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-neutral-800">{booking.subject}</h3>
                        <Badge variant={status.variant}>
                          <status.icon className="h-3 w-3 mr-1" aria-hidden="true" />
                          {status.label}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-neutral-500">
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" aria-hidden="true" />
                          {booking.studentId?.name || 'Student'} · {booking.studentId?.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDateTime(booking.sessionDate)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDuration(booking.duration)}
                        </span>
                      </div>

                      {booking.notes && (
                        <p className="text-sm text-neutral-500 bg-neutral-50 p-2 rounded-lg">
                          <span className="font-medium">Student notes:</span> {booking.notes}
                        </p>
                      )}

                      {/* Meeting link input for confirmed sessions */}
                      {isConfirmed && !booking.meetingLink && (
                        <div className="flex gap-2 mt-2">
                          <div className="relative flex-1">
                            <Video className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" aria-hidden="true" />
                            <Input
                              placeholder="Add meeting link (Zoom, Google Meet...)"
                              value={meetingLink[booking._id] || ''}
                              onChange={(e) => setMeetingLink((prev) => ({ ...prev, [booking._id]: e.target.value }))}
                              className="pl-9 text-sm"
                            />
                          </div>
                          <Button
                            size="sm"
                            onClick={() =>
                              mutation.mutate({
                                id: booking._id,
                                data: { meetingLink: meetingLink[booking._id] },
                              })
                            }
                          >
                            Save
                          </Button>
                        </div>
                      )}

                      {booking.meetingLink && (
                        <a
                          href={booking.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm text-primary hover:underline"
                        >
                          <Video className="h-3.5 w-3.5" aria-hidden="true" />
                          Join Meeting
                        </a>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="text-lg font-bold text-primary">
                        {formatCurrency(booking.payment?.amount || 0)}
                      </div>
                      <div className="flex gap-2">
                        {isPending && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => mutation.mutate({ id: booking._id, data: { status: 'confirmed' } })}
                              loading={mutation.isPending}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-secondary border-secondary hover:bg-secondary hover:text-white"
                              onClick={() => mutation.mutate({ id: booking._id, data: { status: 'cancelled', cancellationReason: 'Unable to accommodate' } })}
                            >
                              Decline
                            </Button>
                          </>
                        )}
                        {isConfirmed && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => mutation.mutate({ id: booking._id, data: { status: 'completed' } })}
                          >
                            Mark Complete
                          </Button>
                        )}
                      </div>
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
