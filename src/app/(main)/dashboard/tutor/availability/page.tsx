'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Clock, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/hooks/useToast'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, '0')
  return `${h}:00`
})

interface DaySlot {
  enabled: boolean
  startTime: string
  endTime: string
}

const defaultSlot: DaySlot = { enabled: false, startTime: '09:00', endTime: '17:00' }

export default function TutorAvailabilityPage() {
  const { user: session } = useAuth()
  const [slots, setSlots] = useState<DaySlot[]>(DAYS.map(() => ({ ...defaultSlot })))
  const [tutorId, setTutorId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    fetch('/api/tutors?myProfile=1')
      .then((r) => r.json())
      .then((json) => {
        if (json.data?.[0]) {
          const profile = json.data[0]
          setTutorId(profile.id || profile._id)
          if (profile.availability?.length) {
            const updated = DAYS.map((_, i) => {
              const slot = profile.availability.find((s: { dayOfWeek: number; startTime: string; endTime: string }) => s.dayOfWeek === i)
              return slot ? { enabled: true, startTime: slot.startTime, endTime: slot.endTime } : { ...defaultSlot }
            })
            setSlots(updated)
          }
        }
        setFetching(false)
      })
      .catch(() => setFetching(false))
  }, [])

  const toggleDay = (dayIndex: number) => {
    setSlots((prev) => {
      const updated = [...prev]
      updated[dayIndex] = { ...updated[dayIndex], enabled: !updated[dayIndex].enabled }
      return updated
    })
  }

  const updateTime = (dayIndex: number, field: 'startTime' | 'endTime', value: string) => {
    setSlots((prev) => {
      const updated = [...prev]
      updated[dayIndex] = { ...updated[dayIndex], [field]: value }
      return updated
    })
  }

  const handleSave = async () => {
    if (!tutorId) {
      toast({ title: 'Please create your tutor profile first', variant: 'destructive' })
      return
    }
    setLoading(true)
    const availability = slots
      .map((slot, i) => slot.enabled ? { dayOfWeek: i, startTime: slot.startTime, endTime: slot.endTime } : null)
      .filter(Boolean)

    try {
      const res = await fetch(`/api/tutors/${tutorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availability }),
      })
      if (!res.ok) throw new Error('Failed to save')
      toast({ title: 'Availability saved!', description: 'Students can now see your schedule.' })
    } catch {
      toast({ title: 'Failed to save availability', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return <div className="animate-pulse space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-16 bg-neutral-100 rounded-xl" />)}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">My Availability</h1>
          <p className="text-neutral-500 mt-1 text-sm">Set your weekly teaching schedule</p>
        </div>
        <Button onClick={handleSave} loading={loading} className="gap-2">
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Schedule
        </Button>
      </div>

      <div className="space-y-3">
        {DAYS.map((day, i) => (
          <Card key={day} className={slots[i].enabled ? 'border-primary/30 bg-primary/5' : ''}>
            <CardContent className="p-4">
              <div className="flex items-center gap-4 flex-wrap">
                <label className="flex items-center gap-3 cursor-pointer min-w-[120px]">
                  <div
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${slots[i].enabled ? 'bg-primary' : 'bg-neutral-200'}`}
                    onClick={() => toggleDay(i)}
                    role="switch"
                    aria-checked={slots[i].enabled}
                    aria-label={`${day} availability`}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' || e.key === ' ' ? toggleDay(i) : null}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${slots[i].enabled ? 'translate-x-5' : ''}`} />
                  </div>
                  <span className={`font-medium text-sm ${slots[i].enabled ? 'text-primary' : 'text-neutral-500'}`}>{day}</span>
                </label>

                {slots[i].enabled && (
                  <div className="flex items-center gap-2 ml-auto">
                    <Clock className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                    <select
                      value={slots[i].startTime}
                      onChange={(e) => updateTime(i, 'startTime', e.target.value)}
                      className="text-sm border border-border rounded-lg px-2 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label={`${day} start time`}
                    >
                      {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <span className="text-neutral-400 text-sm">to</span>
                    <select
                      value={slots[i].endTime}
                      onChange={(e) => updateTime(i, 'endTime', e.target.value)}
                      className="text-sm border border-border rounded-lg px-2 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label={`${day} end time`}
                    >
                      {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                )}

                {!slots[i].enabled && (
                  <span className="text-sm text-neutral-400 ml-auto">Unavailable</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
