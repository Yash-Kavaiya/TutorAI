'use client'

import { useState } from 'react'
import { Coins } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/useToast'

interface ApplicationFormProps {
  taskId: string
  coinBudget: number
  onSuccess: () => void
}

export default function ApplicationForm({ taskId, coinBudget, onSuccess }: ApplicationFormProps) {
  
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    message: '',
    proposedCoins: coinBudget,
    estimatedDuration: 60,
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`/api/tasks/${taskId}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error?.toString() || 'Failed')
      toast({ title: 'Application submitted!', description: 'The student will review your application.' })
      onSuccess()
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-neutral-700 mb-1.5">
          Your message to the student *
        </label>
        <textarea
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
          placeholder="Introduce yourself, explain your approach to this task, and why you're the best fit..."
          required
          minLength={20}
          maxLength={2000}
          rows={5}
          className="w-full text-sm border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
        />
        <p className="text-xs text-neutral-400 mt-1">{form.message.length}/2000</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5">
            Your coin bid
          </label>
          <div className="flex items-center gap-2 border border-border rounded-xl px-3 py-2.5">
            <Coins className="h-4 w-4 text-yellow-500 shrink-0" />
            <input
              type="number"
              value={form.proposedCoins}
              onChange={(e) => setForm((p) => ({ ...p, proposedCoins: Number(e.target.value) }))}
              min={1}
              max={coinBudget * 2}
              className="w-full text-sm font-semibold focus:outline-none"
            />
          </div>
          <p className="text-xs text-neutral-400 mt-1">Student budget: {coinBudget} coins</p>
        </div>
        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-1.5">
            Est. duration (min)
          </label>
          <select
            value={form.estimatedDuration}
            onChange={(e) => setForm((p) => ({ ...p, estimatedDuration: Number(e.target.value) }))}
            className="w-full text-sm border border-border rounded-xl px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {[15, 30, 45, 60, 90, 120, 180, 240].map((m) => (
              <option key={m} value={m}>{m} min</option>
            ))}
          </select>
        </div>
      </div>

      <Button type="submit" loading={loading} className="w-full">
        Submit Application
      </Button>
    </form>
  )
}
