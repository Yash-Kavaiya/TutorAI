import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  MapPin, Clock, Star, BookOpen, GraduationCap, Award, Users,
  Globe, Monitor, MessageCircle, Calendar
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import StarRating from '@/components/shared/StarRating'
import ReviewSection from '@/components/tutors/ReviewSection'
import { formatHourlyRate, formatDuration } from '@/lib/utils/formatters'

async function getTutor(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/tutors/${id}`, { cache: 'no-store' })
  if (!res.ok) return null
  const json = await res.json()
  return json.data
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const tutor = await getTutor(params.id)
  if (!tutor) return { title: 'Tutor Not Found' }
  const name = tutor.userId?.name || 'Tutor'
  return {
    title: `${name} — ${tutor.subjects?.[0] || 'Expert'} Tutor`,
    description: tutor.headline,
    openGraph: { images: tutor.userId?.avatar ? [tutor.userId.avatar] : [] },
  }
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default async function TutorProfilePage({ params }: { params: { id: string } }) {
  const tutor = await getTutor(params.id)
  if (!tutor) notFound()

  const name = tutor.userId?.name || 'Tutor'
  const avatar = tutor.userId?.avatar

  return (
    <div className="container-main py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Sidebar */}
        <aside className="lg:col-span-1 space-y-4">
          <Card>
            <CardContent className="p-6 text-center">
              {avatar ? (
                <Image
                  src={avatar}
                  alt={name}
                  width={96}
                  height={96}
                  className="rounded-full object-cover mx-auto mb-3"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">
                  {name.charAt(0)}
                </div>
              )}
              <h1 className="text-xl font-bold text-neutral-800">{name}</h1>
              <p className="text-sm text-neutral-500 mt-1">{tutor.headline}</p>

              <div className="flex items-center justify-center gap-2 mt-3">
                <StarRating rating={tutor.stats?.averageRating || 0} size="sm" />
                <span className="text-sm font-semibold">{(tutor.stats?.averageRating || 0).toFixed(1)}</span>
                <span className="text-sm text-neutral-400">({tutor.stats?.totalReviews || 0} reviews)</span>
              </div>

              <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm text-neutral-500">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>{tutor.location?.city}, {tutor.location?.state}</span>
                </div>
                <div className="flex items-center gap-2">
                  {tutor.location?.teachingMode === 'online' ? (
                    <Monitor className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Globe className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="capitalize">{tutor.location?.teachingMode === 'both' ? 'Online & In-Person' : tutor.location?.teachingMode}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>{tutor.stats?.totalSessions || 0} sessions completed</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-3xl font-bold text-primary">{formatHourlyRate(tutor.hourlyRate || 0)}</div>
                {tutor.trialSessionFree && (
                  <p className="text-xs text-green-600 font-semibold mt-1">Free trial session</p>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <Button className="w-full gap-2" asChild>
                  <Link href={`/booking?tutor=${tutor._id}`}>
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    Book a Session
                  </Link>
                </Button>
                <Button variant="outline" className="w-full gap-2">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Message
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Session durations */}
          {tutor.sessionDurations?.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-neutral-700 mb-3">Session Lengths</h3>
                <div className="flex flex-wrap gap-2">
                  {tutor.sessionDurations.map((d: number) => (
                    <Badge key={d} variant="outline">{formatDuration(d)}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Availability */}
          {tutor.availability?.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-neutral-700 mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Weekly Availability
                </h3>
                <div className="space-y-1.5">
                  {tutor.availability.map((slot: { dayOfWeek: number; startTime: string; endTime: string }, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="font-medium text-neutral-700">{DAY_NAMES[slot.dayOfWeek]}</span>
                      <span className="text-neutral-500">{slot.startTime} – {slot.endTime}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </aside>

        {/* Right: Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Subjects */}
          <div>
            <h2 className="text-lg font-bold text-neutral-800 mb-3 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
              Subjects
            </h2>
            <div className="flex flex-wrap gap-2">
              {tutor.subjects?.map((subject: string) => (
                <Badge key={subject} variant="default" className="capitalize">{subject}</Badge>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div>
            <h2 className="text-lg font-bold text-neutral-800 mb-3">About</h2>
            <div
              className="prose prose-sm max-w-none text-neutral-600"
              dangerouslySetInnerHTML={{ __html: tutor.bio || '' }}
            />
          </div>

          {/* Education */}
          {tutor.education?.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-neutral-800 mb-3 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" />
                Education
              </h2>
              <div className="space-y-3">
                {tutor.education.map((edu: { degree: string; field: string; institution: string; year?: number }, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-neutral-800">{edu.degree} in {edu.field}</div>
                      <div className="text-sm text-neutral-500">{edu.institution}{edu.year ? `, ${edu.year}` : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {tutor.certifications?.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-neutral-800 mb-3 flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" aria-hidden="true" />
                Certifications
              </h2>
              <div className="flex flex-wrap gap-2">
                {tutor.certifications.map((cert: { name: string; issuer?: string }, i: number) => (
                  <Badge key={i} variant="accent" className="gap-1">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    {cert.name}
                    {cert.issuer && <span className="opacity-70">· {cert.issuer}</span>}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Star, label: 'Rating', value: `${(tutor.stats?.averageRating || 0).toFixed(1)}/5` },
              { icon: Users, label: 'Students', value: tutor.stats?.totalSessions || 0 },
              { icon: MessageCircle, label: 'Reviews', value: tutor.stats?.totalReviews || 0 },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="p-4 text-center">
                  <stat.icon className="h-5 w-5 text-primary mx-auto mb-1" aria-hidden="true" />
                  <div className="text-xl font-bold text-neutral-800">{stat.value}</div>
                  <div className="text-xs text-neutral-500">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Reviews */}
          <ReviewSection tutorId={tutor._id} />
        </div>
      </div>
    </div>
  )
}
