'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

const TYPES = [
  { value: '', label: 'All Types' },
  { value: 'homework', label: '📚 Homework' },
  { value: 'lesson', label: '🎓 Lesson' },
  { value: 'lecture', label: '🎤 Lecture' },
  { value: 'session', label: '📅 Session' },
]

const LEVELS = [
  { value: '', label: 'All Levels' },
  { value: 'elementary', label: 'Elementary' },
  { value: 'middle', label: 'Middle School' },
  { value: 'high', label: 'High School' },
  { value: 'college', label: 'College' },
  { value: 'adult', label: 'Adult' },
]

const SORTS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'budget_high', label: 'Highest Budget' },
  { value: 'budget_low', label: 'Lowest Budget' },
  { value: 'deadline', label: 'Deadline Soon' },
]

export default function TaskFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      params.set('page', '1')
      router.push(`/tasks?${params.toString()}`)
    },
    [router, searchParams]
  )

  const val = (key: string) => searchParams.get(key) || ''

  return (
    <div className="space-y-5">
      {/* Task Type */}
      <div>
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Task Type</p>
        <div className="flex flex-col gap-1">
          {TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => update('type', t.value)}
              className={`text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                val('type') === t.value
                  ? 'bg-primary text-white font-medium'
                  : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Level */}
      <div>
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Level</p>
        <select
          value={val('level')}
          onChange={(e) => update('level', e.target.value)}
          className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
      </div>

      {/* Coin Budget */}
      <div>
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Coin Budget</p>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={val('minBudget')}
            onChange={(e) => update('minBudget', e.target.value)}
            className="w-full text-sm border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <input
            type="number"
            placeholder="Max"
            value={val('maxBudget')}
            onChange={(e) => update('maxBudget', e.target.value)}
            className="w-full text-sm border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Sort By</p>
        <select
          value={val('sort') || 'newest'}
          onChange={(e) => update('sort', e.target.value)}
          className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Subject Search */}
      <div>
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Subject</p>
        <input
          type="text"
          placeholder="e.g. Calculus, Python..."
          value={val('subject')}
          onChange={(e) => update('subject', e.target.value)}
          className="w-full text-sm border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <button
        onClick={() => router.push('/tasks')}
        className="w-full text-sm text-neutral-500 hover:text-primary underline underline-offset-2"
      >
        Clear all filters
      </button>
    </div>
  )
}
