import { Search, Calendar, BookOpen } from 'lucide-react'

const steps = [
  {
    icon: Search,
    step: '01',
    title: 'Find Your Tutor',
    description:
      'Search by subject, price, or let our AI match you with the perfect tutor based on your learning goals and style.',
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: Calendar,
    step: '02',
    title: 'Book a Session',
    description:
      'Choose a time that works for you from the tutor\'s real-time availability. Many tutors offer a free trial session.',
    color: 'text-secondary',
    bg: 'bg-secondary/10',
  },
  {
    icon: BookOpen,
    step: '03',
    title: 'Start Learning',
    description:
      'Meet online or in person. Get AI-generated lesson plans and use our AI homework helper between sessions.',
    color: 'text-accent-dark',
    bg: 'bg-accent/20',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-neutral-100">
      <div className="container-main">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-800 mb-4">
            Learning Made Simple
          </h2>
          <p className="text-lg text-neutral-500 max-w-2xl mx-auto">
            From finding a tutor to booking a session, we&apos;ve made every step effortless.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connection line */}
          <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30" aria-hidden="true" />

          {steps.map((step, index) => (
            <div key={step.step} className="relative text-center">
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${step.bg} mb-6`}>
                <step.icon className={`h-7 w-7 ${step.color}`} aria-hidden="true" />
              </div>
              <div className="absolute -top-2 -right-2 w-7 h-7 bg-white border-2 border-border rounded-full flex items-center justify-center text-xs font-bold text-neutral-500">
                {index + 1}
              </div>
              <h3 className="text-xl font-bold text-neutral-800 mb-3">{step.title}</h3>
              <p className="text-neutral-500 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
