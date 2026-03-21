'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Sparkles, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'

const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'History', 'Biology', 'Computer Science', 'Economics']

export default function HeroSection() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [useAI, setUseAI] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    if (useAI) {
      router.push(`/tutors?ai=1&q=${encodeURIComponent(query)}`)
    } else {
      router.push(`/tutors?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <section className="gradient-hero text-white relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" aria-hidden="true">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      {/* Stars decoration */}
      <div className="absolute top-8 right-8 flex gap-1 opacity-60" aria-hidden="true">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-accent text-accent" />
        ))}
      </div>

      <div className="container-main py-20 lg:py-28 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>AI-Powered Tutor Matching</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-balance leading-tight">
            Find Your{' '}
            <span className="text-accent">Perfect Tutor</span>
            {' '}with AI
          </h1>

          <p className="text-lg sm:text-xl text-white/80 mb-8 text-balance">
            Connect with expert tutors for math, science, English &amp; more.
            Get personalized AI homework help and custom lesson plans — all in one place.
          </p>

          {/* Search form */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl p-2 shadow-2xl">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  {useAI ? (
                    <Sparkles className="absolute left-3 top-3 h-5 w-5 text-primary" aria-hidden="true" />
                  ) : (
                    <Search className="absolute left-3 top-3 h-5 w-5 text-neutral-400" aria-hidden="true" />
                  )}
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      useAI
                        ? 'Describe what you need, e.g. "Help with AP Calculus integration"'
                        : 'Search by subject, name, or topic...'
                    }
                    className="w-full pl-10 pr-4 py-3 text-neutral-800 rounded-xl focus:outline-none text-sm placeholder:text-neutral-400"
                    aria-label={useAI ? 'AI-powered tutor search' : 'Tutor search'}
                  />
                </div>
                <Button type="submit" size="lg" className="shrink-0">
                  {useAI ? (
                    <>
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      AI Match
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" aria-hidden="true" />
                      Search
                    </>
                  )}
                </Button>
              </div>

              {/* AI Toggle */}
              <div className="flex items-center justify-between mt-2 px-1">
                <button
                  type="button"
                  onClick={() => setUseAI(!useAI)}
                  className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg transition-colors ${
                    useAI
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-neutral-500 hover:text-primary hover:bg-primary/5'
                  }`}
                  aria-pressed={useAI}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  AI Smart Match {useAI ? 'ON' : 'OFF'}
                </button>
                <span className="text-xs text-neutral-400 hidden sm:block">
                  Free trial • No credit card required
                </span>
              </div>
            </div>
          </form>

          {/* Subject pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {subjects.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => router.push(`/tutors?subject=${encodeURIComponent(subject.toLowerCase())}`)}
                className="text-sm px-3 py-1.5 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 transition-colors backdrop-blur-sm"
              >
                {subject}
              </button>
            ))}
          </div>

          {/* Stats */}
          <div className="flex justify-center gap-8 mt-10 pt-8 border-t border-white/20">
            {[
              { value: '10,000+', label: 'Expert Tutors' },
              { value: '50,000+', label: 'Happy Students' },
              { value: '4.9★', label: 'Average Rating' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold text-accent">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
