'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Coins, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/useToast'

const TASK_TYPES = [
  { value: 'homework', label: '📚 Homework Help', desc: 'Get help solving specific problems' },
  { value: 'lesson',   label: '🎓 Lesson Plan',   desc: 'Request a structured learning plan' },
  { value: 'lecture',  label: '🎤 Lecture',        desc: 'Request an explanation or lecture' },
  { value: 'session',  label: '📅 Live Session',   desc: 'Book a real-time tutoring session' },
]

const LEVELS = ['elementary', 'middle', 'high', 'college', 'adult']

const SUBJECTS = [
  'Mathematics', 'Algebra', 'Calculus', 'Statistics',
  'Physics', 'Chemistry', 'Biology', 'Science',
  'English', 'Writing', 'Literature', 'History',
  'Computer Science', 'Python', 'JavaScript', 'Java',
  'Economics', 'Spanish', 'French', 'Other',
]

interface PostTaskFormProps {
  coinBalance: number
}

export default function PostTaskForm({ coinBalance }: PostTaskFormProps) {
  const router = useRouter()
  
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: '',
    customSubject: '',
    type: 'homework',
    level: 'high',
    coinBudget: 50,
    deadline: '',
    tags: '',
  })

  const set = (k: string, v: string | number) => setForm((prev) => ({ ...prev, [k]: v }))

  const subject = form.subject === 'Other' ? form.customSubject : form.subject
  const insufficientCoins = form.coinBudget > coinBalance

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject) { toast({ title: 'Select a subject', variant: 'destructive' }); return }
    if (insufficientCoins) { toast({ title: 'Insufficient coins', variant: 'destructive' }); return }

    setLoading(true)
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          subject,
          type: form.type,
          level: form.level,
          coinBudget: form.coinBudget,
          deadline: form.deadline ? new Date(form.deadline).toISOString() : undefined,
          tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error?.toString() || 'Failed')
      toast({ title: 'Task posted!', description: `${form.coinBudget} coins held in escrow.` })
      router.push(`/tasks/${data.data._id}`)
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed to post task', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Task Type */}
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-3">Task Type</label>
        <div className="grid grid-cols-2 gap-3">
          {TASK_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => set('type', t.value)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                form.type === t.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-neutral-300'
              }`}
            >
              <div className="font-semibold text-sm">{t.label}</div>
              <div className="text-xs text-neutral-500 mt-0.5">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-1.5">Title *</label>
        <Input
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Help me solve integration by parts problems"
          required
          minLength={10}
          maxLength={200}
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-1.5">Describe your task *</label>
        <textarea
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Explain what you need help with in detail. Include what you've tried, where you're stuck, and any specific requirements..."
          required
          minLength={30}
          maxLength={5000}
          rows={5}
          className="w-full text-sm border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
        />
        <p className="text-xs text-neutral-400 mt-1">{form.description.length}/5000</p>
      </div>

      {/* Subject + Level */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5">Subject *</label>
          <select
            value={form.subject}
            onChange={(e) => set('subject', e.target.value)}
            required
            className="w-full text-sm border border-border rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Select subject</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {form.subject === 'Other' && (
            <Input
              className="mt-2"
              value={form.customSubject}
              onChange={(e) => set('customSubject', e.target.value)}
              placeholder="Enter subject"
              required
            />
          )}
        </div>
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5">Level</label>
          <select
            value={form.level}
            onChange={(e) => set('level', e.target.value)}
            className="w-full text-sm border border-border rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {LEVELS.map((l) => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {/* Coin Budget */}
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-1.5">
          Coin Budget *
          <span className="ml-2 text-xs font-normal text-neutral-500">(your balance: {coinBalance} coins)</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={5}
            max={Math.min(coinBalance, 1000)}
            step={5}
            value={form.coinBudget}
            onChange={(e) => set('coinBudget', Number(e.target.value))}
            className="flex-1 accent-primary"
          />
          <div className="flex items-center gap-1 bg-accent/20 text-accent-dark font-bold text-sm px-3 py-1.5 rounded-lg w-24 justify-center">
            <Coins className="h-4 w-4 text-yellow-500" />
            {form.coinBudget}
          </div>
        </div>
        {insufficientCoins && (
          <p className="flex items-center gap-1 text-xs text-secondary mt-1">
            <AlertCircle className="h-3.5 w-3.5" />
            Insufficient coins — <a href="/dashboard/student/coins" className="underline">buy more</a>
          </p>
        )}
        <p className="text-xs text-neutral-400 mt-1">Coins are held in escrow until the task is completed.</p>
      </div>

      {/* Deadline */}
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-1.5">Deadline (optional)</label>
        <Input
          type="datetime-local"
          value={form.deadline}
          onChange={(e) => set('deadline', e.target.value)}
          min={new Date().toISOString().slice(0, 16)}
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-1.5">Tags (optional)</label>
        <Input
          value={form.tags}
          onChange={(e) => set('tags', e.target.value)}
          placeholder="integration, calculus, AP exam (comma-separated)"
        />
      </div>

      <Button type="submit" loading={loading} disabled={insufficientCoins} size="lg" className="w-full">
        Post Task ({form.coinBudget} coins)
      </Button>
    </form>
  )
}
