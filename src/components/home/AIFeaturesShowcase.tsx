import { Sparkles, MessageCircle, ClipboardList, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const features = [
  {
    icon: Sparkles,
    title: 'AI Tutor Matching',
    description:
      'Describe what you need in plain English. Our AI analyzes hundreds of tutor profiles to find your perfect match — faster than any search filter.',
    cta: 'Try AI Match',
    href: '/tutors?ai=1',
    color: 'text-primary',
    bg: 'bg-primary/5',
    border: 'border-primary/20',
  },
  {
    icon: MessageCircle,
    title: 'AI Homework Helper',
    description:
      'Get instant, educational answers to homework questions 24/7. Our AI explains concepts step-by-step, so you truly understand — not just get answers.',
    cta: 'Try Free Now',
    href: '/ai-assistant',
    color: 'text-secondary',
    bg: 'bg-secondary/5',
    border: 'border-secondary/20',
  },
  {
    icon: ClipboardList,
    title: 'AI Lesson Planner',
    description:
      'Generate customized lesson plans for any subject, level, and duration in seconds. Tutors love it; students get structured learning paths.',
    cta: 'Generate a Plan',
    href: '/dashboard/student/ai-tools',
    color: 'text-accent-dark',
    bg: 'bg-accent/10',
    border: 'border-accent/30',
  },
]

export default function AIFeaturesShowcase() {
  return (
    <section className="py-20">
      <div className="container-main">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Powered by Claude AI
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-800 mb-4">
            AI That Actually Teaches
          </h2>
          <p className="text-lg text-neutral-500 max-w-2xl mx-auto">
            Three powerful AI tools built specifically for education — not just another chatbot.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`p-6 rounded-2xl border-2 ${feature.bg} ${feature.border} card-hover`}
            >
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white shadow-sm mb-4`}>
                <feature.icon className={`h-6 w-6 ${feature.color}`} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-neutral-800 mb-3">{feature.title}</h3>
              <p className="text-neutral-500 text-sm leading-relaxed mb-5">{feature.description}</p>
              <Button variant="outline" size="sm" className="gap-1 group" asChild>
                <Link href={feature.href}>
                  {feature.cta}
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
