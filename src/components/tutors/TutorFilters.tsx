'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science', 'Economics', 'Spanish', 'SAT Prep', 'Music', 'Art']
const MODES = [{ value: 'online', label: 'Online' }, { value: 'in-person', label: 'In-Person' }, { value: 'both', label: 'Both' }]
const RATINGS = [{ value: '4.5', label: '4.5+' }, { value: '4', label: '4.0+' }, { value: '3.5', label: '3.5+' }]
const SORT_OPTIONS = [
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'reviews', label: 'Most Reviews' },
  { value: 'newest', label: 'Newest' },
]

export default function TutorFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [q, setQ] = useState(searchParams.get('q') || '')

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.set('page', '1')
    startTransition(() => router.push(`/tutors?${params.toString()}`))
  }

  const clearAll = () => {
    setQ('')
    startTransition(() => router.push('/tutors'))
  }

  const activeFilters = ['subject', 'mode', 'minRating', 'sort'].filter((key) =>
    searchParams.has(key)
  )

  return (
    <aside className="space-y-6">
      {/* Search */}
      <div>
        <label htmlFor="tutor-search" className="text-sm font-semibold text-neutral-700 block mb-2">
          Search
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            updateParam('q', q || null)
          }}
        >
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" aria-hidden="true" />
            <Input
              id="tutor-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Subject, name, topic..."
              className="pl-9 pr-4"
            />
          </div>
        </form>
      </div>

      {/* Active filters */}
      {activeFilters.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Active Filters</span>
            <button onClick={clearAll} className="text-xs text-secondary hover:underline flex items-center gap-1">
              <X className="h-3 w-3" /> Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeFilters.map((key) => (
              <Badge
                key={key}
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => updateParam(key, null)}
              >
                {searchParams.get(key)}
                <X className="h-2.5 w-2.5" />
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Sort */}
      <div>
        <label className="text-sm font-semibold text-neutral-700 block mb-2">Sort by</label>
        <div className="space-y-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateParam('sort', opt.value)}
              className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                searchParams.get('sort') === opt.value || (!searchParams.get('sort') && opt.value === 'rating')
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label className="text-sm font-semibold text-neutral-700 block mb-2">Subject</label>
        <div className="flex flex-wrap gap-1.5">
          {SUBJECTS.map((subject) => (
            <button
              key={subject}
              onClick={() =>
                updateParam('subject', searchParams.get('subject') === subject.toLowerCase() ? null : subject.toLowerCase())
              }
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                searchParams.get('subject') === subject.toLowerCase()
                  ? 'bg-primary text-white border-primary'
                  : 'border-border text-neutral-600 hover:border-primary hover:text-primary'
              }`}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <label className="text-sm font-semibold text-neutral-700 block mb-2">Hourly Rate (USD)</label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-neutral-400 mb-1 block">Min</label>
            <Input
              type="number"
              placeholder="$0"
              defaultValue={searchParams.get('minPrice') ? String(Number(searchParams.get('minPrice')) / 100) : ''}
              onBlur={(e) => updateParam('minPrice', e.target.value ? String(Number(e.target.value) * 100) : null)}
              className="text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-400 mb-1 block">Max</label>
            <Input
              type="number"
              placeholder="$500"
              defaultValue={searchParams.get('maxPrice') ? String(Number(searchParams.get('maxPrice')) / 100) : ''}
              onBlur={(e) => updateParam('maxPrice', e.target.value ? String(Number(e.target.value) * 100) : null)}
              className="text-sm"
            />
          </div>
        </div>
      </div>

      {/* Teaching mode */}
      <div>
        <label className="text-sm font-semibold text-neutral-700 block mb-2">Teaching Mode</label>
        <div className="space-y-1.5">
          {MODES.map((mode) => (
            <button
              key={mode.value}
              onClick={() =>
                updateParam('mode', searchParams.get('mode') === mode.value ? null : mode.value)
              }
              className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                searchParams.get('mode') === mode.value
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <label className="text-sm font-semibold text-neutral-700 block mb-2">Minimum Rating</label>
        <div className="space-y-1.5">
          {RATINGS.map((r) => (
            <button
              key={r.value}
              onClick={() =>
                updateParam('minRating', searchParams.get('minRating') === r.value ? null : r.value)
              }
              className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                searchParams.get('minRating') === r.value
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              <span className="text-accent">★</span> {r.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
