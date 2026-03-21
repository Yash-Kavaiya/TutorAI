import TutorCard from './TutorCard'
import { Skeleton } from '@/components/ui/skeleton'
import EmptyState from '@/components/shared/EmptyState'
import { Users } from 'lucide-react'
import type { TutorCardData } from '@/types'

interface TutorGridProps {
  tutors?: TutorCardData[]
  loading?: boolean
  total?: number
}

function TutorCardSkeleton() {
  return (
    <div className="rounded-xl border border-border p-5 space-y-4">
      <div className="flex items-start gap-3">
        <Skeleton className="h-14 w-14 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-3 w-32" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </div>
  )
}

export default function TutorGrid({ tutors, loading, total }: TutorGridProps) {
  if (loading) {
    return (
      <div>
        <div className="h-4 mb-4">
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <TutorCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (!tutors || tutors.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-16 w-16 text-neutral-300" />}
        title="No tutors found"
        description="Try adjusting your filters or search query to find more tutors."
        action={{ label: 'Clear filters', href: '/tutors' }}
      />
    )
  }

  return (
    <div>
      {total !== undefined && (
        <p className="text-sm text-neutral-500 mb-4">
          <span className="font-semibold text-neutral-800">{total.toLocaleString()}</span> tutors found
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {tutors.map((tutor) => (
          <TutorCard key={tutor.id} tutor={tutor} />
        ))}
      </div>
    </div>
  )
}
