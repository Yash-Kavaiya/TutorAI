import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-100 px-4 py-12">
      <Link href="/" className="flex items-center gap-2 font-bold text-2xl text-primary mb-8">
        <BookOpen className="h-7 w-7 text-secondary" />
        <span>
          Tutor<span className="text-secondary">AI</span>
        </span>
      </Link>
      {children}
    </div>
  )
}
