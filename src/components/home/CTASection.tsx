import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react'

export default function CTASection() {
  return (
    <section className="py-20">
      <div className="container-main">
        <div className="gradient-cta rounded-3xl p-8 lg:p-16 text-white text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-10" aria-hidden="true">
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          </div>

          <div className="relative">
            <h2 className="text-3xl lg:text-5xl font-bold mb-4 text-balance">
              Ready to Transform Your Learning?
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Join 50,000+ students and tutors. Start free today — no credit card required.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="accent" className="gap-2 font-bold" asChild>
                <Link href="/register?role=student">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  Find a Tutor — Free
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="xl"
                className="gap-2 bg-white text-secondary hover:bg-neutral-100 font-bold"
                asChild
              >
                <Link href="/register?role=tutor">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                  Become a Tutor
                </Link>
              </Button>
            </div>

            <p className="text-sm text-white/60 mt-6">
              🔒 Secure payments &nbsp;•&nbsp; ✅ Verified tutors &nbsp;•&nbsp; 🎯 AI-powered matching
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
