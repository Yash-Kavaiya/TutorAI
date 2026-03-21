import { Suspense } from 'react'
import type { Metadata } from 'next'
import HeroSection from '@/components/home/HeroSection'
import HowItWorks from '@/components/home/HowItWorks'
import AIFeaturesShowcase from '@/components/home/AIFeaturesShowcase'
import SubjectCategories from '@/components/home/SubjectCategories'
import Testimonials from '@/components/home/Testimonials'
import CTASection from '@/components/home/CTASection'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'TutorAI — Find Your Perfect Tutor with AI',
  description:
    'AI-powered tutor marketplace. Find expert tutors for math, science, English, and more. Get personalized AI homework help and custom lesson plans.',
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorks />
      <AIFeaturesShowcase />
      <SubjectCategories />
      <Testimonials />
      <CTASection />
    </>
  )
}
