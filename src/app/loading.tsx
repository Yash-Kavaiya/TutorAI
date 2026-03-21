import { Skeleton } from '@/components/ui/skeleton'

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-neutral-100 animate-pulse">
      {/* Navbar skeleton */}
      <div className="h-16 bg-white border-b border-border" />
      {/* Content skeleton */}
      <div className="container-main py-8">
        <Skeleton className="h-64 w-full rounded-2xl mb-8" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
