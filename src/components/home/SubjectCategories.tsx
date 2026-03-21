import Link from 'next/link'

const subjects = [
  { name: 'Mathematics', icon: '📐', count: '1,240 tutors', subject: 'mathematics' },
  { name: 'Physics', icon: '⚡', count: '580 tutors', subject: 'physics' },
  { name: 'Chemistry', icon: '🧪', count: '490 tutors', subject: 'chemistry' },
  { name: 'Biology', icon: '🧬', count: '520 tutors', subject: 'biology' },
  { name: 'English', icon: '📚', count: '980 tutors', subject: 'english' },
  { name: 'History', icon: '🏛️', count: '340 tutors', subject: 'history' },
  { name: 'Computer Science', icon: '💻', count: '720 tutors', subject: 'computer-science' },
  { name: 'Economics', icon: '📊', count: '410 tutors', subject: 'economics' },
  { name: 'Spanish', icon: '🇪🇸', count: '650 tutors', subject: 'spanish' },
  { name: 'SAT/ACT Prep', icon: '🎯', count: '890 tutors', subject: 'sat-prep' },
  { name: 'Music', icon: '🎵', count: '380 tutors', subject: 'music' },
  { name: 'Art', icon: '🎨', count: '290 tutors', subject: 'art' },
]

export default function SubjectCategories() {
  return (
    <section className="py-20 bg-white">
      <div className="container-main">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-800 mb-4">
            Browse by Subject
          </h2>
          <p className="text-lg text-neutral-500">
            Expert tutors available in 100+ subjects across all grade levels.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {subjects.map((subject) => (
            <Link
              key={subject.name}
              href={`/tutors?subject=${subject.subject}`}
              className="group flex flex-col items-center p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all card-hover text-center"
            >
              <span className="text-3xl mb-2" role="img" aria-label={subject.name}>
                {subject.icon}
              </span>
              <span className="text-sm font-semibold text-neutral-700 group-hover:text-primary transition-colors">
                {subject.name}
              </span>
              <span className="text-xs text-neutral-400 mt-1">{subject.count}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
