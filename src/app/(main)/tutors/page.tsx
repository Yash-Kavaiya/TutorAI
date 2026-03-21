import { Suspense } from 'react'
import type { Metadata } from 'next'
import TutorFilters from '@/components/tutors/TutorFilters'
import TutorGrid from '@/components/tutors/TutorGrid'
import Pagination from '@/components/shared/Pagination'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Find a Tutor',
  description: 'Search and connect with expert tutors in math, science, English, and 100+ subjects.',
}

async function fetchTutors(searchParams: Record<string, string>) {
  const params = new URLSearchParams(searchParams)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/tutors?${params}`, {
    cache: 'no-store',
  })
  if (!res.ok) return { data: [], pagination: { page: 1, totalPages: 1, total: 0, limit: 12 } }
  return res.json()
}

interface TutorsPageProps {
  searchParams: Record<string, string>
}

export default async function TutorsPage({ searchParams }: TutorsPageProps) {
  const result = await fetchTutors(searchParams)
  const tutors = result.data || []
  const pagination = result.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 }

  // Map DB data to TutorCardData shape
  const tutorCards = tutors.map((t: {
    _id: string;
    userId?: { name?: string; avatar?: string };
    headline?: string;
    subjects?: string[];
    hourlyRate?: number;
    stats?: { averageRating?: number; totalReviews?: number; totalSessions?: number };
    location?: { city?: string; state?: string; teachingMode?: string };
    trialSessionFree?: boolean;
    isFeatured?: boolean;
  }) => ({
    id: t._id,
    name: t.userId?.name || 'Tutor',
    avatar: t.userId?.avatar,
    headline: t.headline || '',
    subjects: t.subjects || [],
    hourlyRate: t.hourlyRate || 0,
    stats: {
      averageRating: t.stats?.averageRating || 0,
      totalReviews: t.stats?.totalReviews || 0,
      totalSessions: t.stats?.totalSessions || 0,
    },
    location: {
      city: t.location?.city || '',
      state: t.location?.state || '',
      teachingMode: (t.location?.teachingMode as 'online' | 'in-person' | 'both') || 'online',
    },
    trialSessionFree: t.trialSessionFree || false,
    isFeatured: t.isFeatured || false,
  }))

  const currentPage = parseInt(searchParams.page || '1')

  return (
    <div className="container-main py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-neutral-800 mb-1">Find Your Perfect Tutor</h1>
        <p className="text-neutral-500">Expert tutors available for every subject and level</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters sidebar */}
        <div className="lg:w-64 shrink-0">
          <Suspense fallback={<Skeleton className="h-[500px] w-full rounded-xl" />}>
            <TutorFilters />
          </Suspense>
        </div>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <TutorGrid tutors={tutorCards} total={pagination.total} />

          {pagination.totalPages > 1 && (
            <div className="mt-8">
              <PaginationWrapper
                page={currentPage}
                totalPages={pagination.totalPages}
                searchParams={searchParams}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function PaginationWrapper({
  page,
  totalPages,
  searchParams,
}: {
  page: number
  totalPages: number
  searchParams: Record<string, string>
}) {
  // Server component wrapper — client pagination handled by URL params
  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => {
        const params = new URLSearchParams({ ...searchParams, page: String(p) })
        return (
          <a
            key={p}
            href={`/tutors?${params}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              p === page
                ? 'bg-primary text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </a>
        )
      })}
    </div>
  )
}
