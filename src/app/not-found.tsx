import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl font-bold text-primary mb-4" aria-hidden="true">
        4<span className="text-secondary">0</span>4
      </div>
      <h1 className="text-3xl font-bold text-neutral-800 mb-2">Page not found</h1>
      <p className="text-neutral-500 mb-8 max-w-sm">
        The page you&apos;re looking for doesn&apos;t exist. Let&apos;s get you back on track.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button asChild>
          <Link href="/">Go to homepage</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/tutors">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Find a tutor
          </Link>
        </Button>
      </div>
    </div>
  )
}
