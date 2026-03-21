'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <AlertTriangle className="h-16 w-16 text-secondary mb-4" aria-hidden="true" />
      <h1 className="text-3xl font-bold text-neutral-800 mb-2">Something went wrong</h1>
      <p className="text-neutral-500 mb-6 max-w-sm">
        We encountered an unexpected error. Please try again or contact support if the issue persists.
      </p>
      <div className="flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" onClick={() => (window.location.href = '/')}>
          Go home
        </Button>
      </div>
    </div>
  )
}
