import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'
import QueryProvider from '@/components/providers/QueryProvider'
import { Toaster } from '@/components/ui/toaster'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'TutorAI — Find Your Perfect Tutor with AI',
    template: '%s | TutorAI',
  },
  description:
    'AI-powered tutor marketplace. Find expert tutors for math, science, English, and more. Get personalized AI homework help, AI lesson plans, and smart tutor matching.',
  keywords: ['tutor', 'tutoring', 'AI tutor', 'online tutoring', 'homework help', 'lesson plans'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'TutorAI',
    title: 'TutorAI — Find Your Perfect Tutor with AI',
    description:
      'AI-powered tutor marketplace with smart matching, AI homework help, and personalized lesson plans.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TutorAI' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TutorAI — Find Your Perfect Tutor with AI',
    description: 'AI-powered tutor marketplace with smart matching and homework help.',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AuthProvider>
          <QueryProvider>
            <div id="main-content">{children}</div>
            <Toaster />
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
