import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Clock, Check, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import StarRating from '@/components/shared/StarRating'
import { formatHourlyRate, truncate } from '@/lib/utils/formatters'
import { cn } from '@/lib/utils/cn'
import type { TutorCardData } from '@/types'

interface TutorCardProps {
  tutor: TutorCardData
  className?: string
}

export default function TutorCard({ tutor, className }: TutorCardProps) {
  const modeLabel = {
    online: 'Online',
    'in-person': 'In-Person',
    both: 'Online & In-Person',
  }[tutor.location.teachingMode]

  return (
    <Card className={cn('p-5 card-hover flex flex-col gap-4', className)}>
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {tutor.avatar ? (
            <Image
              src={tutor.avatar}
              alt={tutor.name}
              width={56}
              height={56}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-white text-xl font-bold">
              {tutor.name.charAt(0)}
            </div>
          )}
          {tutor.isFeatured && (
            <span className="absolute -top-1 -right-1 bg-accent rounded-full p-0.5">
              <Star className="h-3 w-3 fill-accent-dark text-accent-dark" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-neutral-800 truncate">{tutor.name}</h3>
          <p className="text-sm text-neutral-500 line-clamp-1">{truncate(tutor.headline, 60)}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <StarRating rating={tutor.stats.averageRating} size="sm" />
            <span className="text-xs font-semibold text-neutral-700">
              {tutor.stats.averageRating.toFixed(1)}
            </span>
            <span className="text-xs text-neutral-400">
              ({tutor.stats.totalReviews})
            </span>
          </div>
        </div>
      </div>

      {/* Subjects */}
      <div className="flex flex-wrap gap-1.5">
        {tutor.subjects.slice(0, 3).map((subject) => (
          <Badge key={subject} variant="default" className="text-xs capitalize">
            {subject}
          </Badge>
        ))}
        {tutor.subjects.length > 3 && (
          <Badge variant="outline" className="text-xs">+{tutor.subjects.length - 3}</Badge>
        )}
      </div>

      {/* Details */}
      <div className="space-y-1.5 text-sm text-neutral-500">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{tutor.location.city}, {tutor.location.state} · {modeLabel}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{tutor.stats.totalSessions} sessions completed</span>
        </div>
        {tutor.trialSessionFree && (
          <div className="flex items-center gap-1.5 text-green-600">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold">Free trial session available</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border mt-auto">
        <div>
          <span className="text-xl font-bold text-primary">{formatHourlyRate(tutor.hourlyRate)}</span>
        </div>
        <Button size="sm" asChild>
          <Link href={`/tutors/${tutor.id}`}>View Profile</Link>
        </Button>
      </div>
    </Card>
  )
}
