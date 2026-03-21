import StarRating from '@/components/shared/StarRating'

const testimonials = [
  {
    name: 'Emily R.',
    role: 'High School Student, CA',
    avatar: '👩‍🎓',
    rating: 5,
    text: 'TutorAI helped me raise my SAT Math score from 580 to 760 in just 8 weeks. The AI matching found me a tutor who specializes in exactly my weak areas.',
  },
  {
    name: 'Marcus T.',
    role: 'College Student, TX',
    avatar: '👨‍💻',
    rating: 5,
    text: 'The AI Homework Helper is incredible. It doesn\'t just give answers — it walks me through the logic so I actually understand Calculus now. Game changer.',
  },
  {
    name: 'Sarah K.',
    role: 'Parent, NY',
    avatar: '👩‍👧',
    rating: 5,
    text: 'My daughter\'s grades went from C\'s to A\'s in science. The AI lesson planner the tutor uses is so personalized — it adapts to her learning pace perfectly.',
  },
  {
    name: 'Dr. James L.',
    role: 'Physics Tutor, FL',
    avatar: '👨‍🏫',
    rating: 5,
    text: 'As a tutor, TutorAI doubled my student pipeline in the first month. The AI lesson planner saves me hours of prep time for every session.',
  },
]

export default function Testimonials() {
  return (
    <section className="py-20 bg-neutral-100">
      <div className="container-main">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-800 mb-4">
            Loved by Students &amp; Tutors
          </h2>
          <p className="text-lg text-neutral-500">
            Over 50,000 success stories and counting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-2xl p-6 shadow-sm border border-border card-hover"
            >
              <StarRating rating={t.rating} size="sm" className="mb-3" />
              <p className="text-sm text-neutral-600 leading-relaxed mb-4 italic">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <span className="text-2xl" role="img" aria-label={t.name}>{t.avatar}</span>
                <div>
                  <div className="text-sm font-semibold text-neutral-800">{t.name}</div>
                  <div className="text-xs text-neutral-400">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
