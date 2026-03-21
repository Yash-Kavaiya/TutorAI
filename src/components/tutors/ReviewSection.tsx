'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { Star, ThumbsUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import StarRating from '@/components/shared/StarRating'
import { Skeleton } from '@/components/ui/skeleton'
import { formatTimeAgo } from '@/lib/utils/formatters'
import EmptyState from '@/components/shared/EmptyState'

interface ReviewSectionProps {
  tutorId: string
}

async function fetchReviews(tutorId: string, page: number) {
  const res = await fetch(`/api/tutors/${tutorId}/reviews?page=${page}&limit=5`)
  if (!res.ok) return { data: [], pagination: { total: 0, totalPages: 1 } }
  return res.json()
}

function ReviewSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-2 p-4 border border-border rounded-xl">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div>
              <Skeleton className="h-4 w-24 mb-1" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  )
}

export default function ReviewSection({ tutorId }: ReviewSectionProps) {
  const { user: session } = useAuth()
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', tutorId, page],
    queryFn: () => fetchReviews(tutorId, page),
  })

  const reviews = data?.data || []
  const pagination = data?.pagination || { total: 0, totalPages: 1 }

  return (
    <section aria-label="Student reviews">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-neutral-800 flex items-center gap-2">
          <Star className="h-5 w-5 text-accent fill-accent" aria-hidden="true" />
          Student Reviews ({pagination.total})
        </h2>
      </div>

      {isLoading ? (
        <ReviewSkeleton />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-12 w-12 text-neutral-200" />}
          title="No reviews yet"
          description="Be the first to review this tutor after completing a session."
          className="py-8"
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review: {
            _id: string;
            studentId?: { name?: string; avatar?: string };
            rating: number;
            title?: string;
            body: string;
            helpfulVotes?: number;
            isVerified?: boolean;
            createdAt: string;
          }) => (
            <div key={review._id} className="p-4 border border-border rounded-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {review.studentId?.name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{review.studentId?.name || 'Student'}</div>
                    <div className="text-xs text-neutral-400">{formatTimeAgo(review.createdAt)}</div>
                  </div>
                </div>
                <StarRating rating={review.rating} size="sm" />
              </div>

              {review.title && (
                <p className="text-sm font-semibold text-neutral-800 mt-3">{review.title}</p>
              )}
              <p className="text-sm text-neutral-600 mt-2 leading-relaxed">{review.body}</p>

              <div className="flex items-center gap-3 mt-3">
                {review.isVerified && (
                  <span className="text-xs text-green-600 font-medium">✓ Verified purchase</span>
                )}
                <button className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-600 transition-colors ml-auto">
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Helpful ({review.helpfulVotes || 0})
                </button>
              </div>
            </div>
          ))}

          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === page ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setPage(p)}
                  aria-current={p === page ? 'page' : undefined}
                >
                  {p}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
