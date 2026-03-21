'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Calendar, Clock, BookOpen, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createBookingSchema, type CreateBookingInput } from '@/lib/validations/booking'
import { formatHourlyRate, formatCurrency, formatDuration } from '@/lib/utils/formatters'
import { toast } from '@/hooks/useToast'

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science', 'Economics', 'Spanish', 'Other']
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']

export default function BookingPage() {
  const { user: session } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const tutorId = searchParams.get('tutor')

  const [tutor, setTutor] = useState<{
    _id: string;
    hourlyRate: number;
    sessionDurations: number[];
    userId?: { name?: string; avatar?: string };
    headline?: string;
    subjects?: string[];
    location?: { teachingMode?: string };
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [selectedDuration, setSelectedDuration] = useState(60)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CreateBookingInput>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      tutorId: tutorId || '',
      duration: 60,
      sessionType: 'online',
    },
  })

  useEffect(() => {
    if (tutorId) {
      fetch(`/api/tutors/${tutorId}`)
        .then((r) => r.json())
        .then((j) => setTutor(j.data))
    }
  }, [tutorId])

  useEffect(() => {
    if (selectedDate && selectedTime) {
      const dt = new Date(`${selectedDate}T${selectedTime}:00`)
      setValue('sessionDate', dt.toISOString())
    }
  }, [selectedDate, selectedTime, setValue])

  useEffect(() => {
    setValue('duration', selectedDuration)
  }, [selectedDuration, setValue])

  if (!session) {
    return (
      <div className="container-main py-16 text-center">
        <AlertCircle className="h-12 w-12 text-secondary mx-auto mb-4" aria-hidden="true" />
        <h2 className="text-xl font-bold mb-2">Sign in to book a session</h2>
        <Button onClick={() => router.push('/login?callbackUrl=/booking' + (tutorId ? `?tutor=${tutorId}` : ''))}>
          Sign in
        </Button>
      </div>
    )
  }

  const cost = tutor ? Math.round((tutor.hourlyRate / 60) * selectedDuration) : 0

  const onSubmit = async (data: CreateBookingInput) => {
    setLoading(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) {
        toast({ title: 'Booking failed', description: json.error, variant: 'destructive' })
        return
      }
      router.push(`/booking/confirmation?id=${json.data._id}`)
    } finally {
      setLoading(false)
    }
  }

  // Get today's date in YYYY-MM-DD format for min date
  const today = new Date().toISOString().split('T')[0]
  // Max date: 60 days from now
  const maxDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  return (
    <div className="container-main py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-neutral-800 mb-6">Book a Session</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Subject */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  What subject do you need help with?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((subject) => {
                    const isSelected = watch('subject') === subject
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => setValue('subject', subject)}
                        className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${
                          isSelected
                            ? 'bg-primary text-white border-primary'
                            : 'border-border text-neutral-600 hover:border-primary hover:text-primary'
                        }`}
                      >
                        {subject}
                      </button>
                    )
                  })}
                </div>
                {errors.subject && <p className="text-xs text-secondary mt-2" role="alert">{errors.subject.message}</p>}
              </CardContent>
            </Card>

            {/* Date */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                  Choose a date
                </CardTitle>
              </CardHeader>
              <CardContent>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={today}
                  max={maxDate}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Session date"
                />
              </CardContent>
            </Card>

            {/* Time */}
            {selectedDate && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                    Choose a time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {TIME_SLOTS.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        className={`py-2 rounded-lg border text-sm font-medium transition-colors ${
                          selectedTime === time
                            ? 'bg-primary text-white border-primary'
                            : 'border-border text-neutral-600 hover:border-primary hover:text-primary'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Duration */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Session duration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  {(tutor?.sessionDurations || [30, 60, 90]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDuration(d)}
                      className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-colors ${
                        selectedDuration === d
                          ? 'bg-primary/10 border-primary text-primary'
                          : 'border-border text-neutral-600 hover:border-primary'
                      }`}
                    >
                      {formatDuration(d)}
                      <div className="text-xs font-normal text-neutral-400 mt-0.5">
                        {tutor ? formatCurrency(Math.round((tutor.hourlyRate / 60) * d)) : ''}
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Session type */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Session type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  {['online', 'in-person'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setValue('sessionType', type as 'online' | 'in-person')}
                      className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold capitalize transition-colors ${
                        watch('sessionType') === type
                          ? 'bg-primary/10 border-primary text-primary'
                          : 'border-border text-neutral-600 hover:border-primary'
                      }`}
                    >
                      {type === 'online' ? '🌐 Online' : '📍 In-Person'}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Notes for tutor (optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <textarea
                  {...register('notes')}
                  placeholder="Topics to cover, specific questions, learning goals..."
                  rows={3}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
                  maxLength={1000}
                />
              </CardContent>
            </Card>

            <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!selectedDate || !selectedTime || !watch('subject')}>
              Request Booking — {formatCurrency(cost)}
            </Button>
          </form>
        </div>

        {/* Booking summary */}
        <aside>
          {tutor && (
            <Card className="sticky top-24">
              <CardContent className="p-5 space-y-4">
                <h2 className="font-bold text-neutral-800">Booking Summary</h2>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                    {tutor.userId?.name?.charAt(0) || 'T'}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{tutor.userId?.name}</div>
                    <div className="text-xs text-neutral-500">{tutor.headline}</div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Rate</span>
                    <span className="font-semibold">{formatHourlyRate(tutor.hourlyRate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Duration</span>
                    <span className="font-semibold">{formatDuration(selectedDuration)}</span>
                  </div>
                  {selectedDate && selectedTime && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Date & Time</span>
                      <span className="font-semibold text-right">{selectedDate}<br />{selectedTime}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-border flex justify-between">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-primary text-lg">{formatCurrency(cost)}</span>
                  </div>
                </div>

                <div className="text-xs text-neutral-400 space-y-1">
                  <p>✓ Free cancellation up to 24 hours before</p>
                  <p>✓ Secure payment via Stripe</p>
                  <p>✓ Money-back guarantee</p>
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}
