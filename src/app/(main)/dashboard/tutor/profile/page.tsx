'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/hooks/useToast'

const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY']
const COMMON_SUBJECTS = ['mathematics','physics','chemistry','biology','english','history','computer science','economics','spanish','french','music','art']

interface ProfileForm {
  headline: string
  bio: string
  hourlyRate: string
  teachingMode: string
  city: string
  state: string
  trialSessionFree: boolean
}

export default function TutorProfilePage() {
  const { user: session } = useAuth()
  const [loading, setLoading] = useState(false)
  const [tutorId, setTutorId] = useState<string>('')
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [form, setForm] = useState<ProfileForm>({
    headline: '',
    bio: '',
    hourlyRate: '75',
    teachingMode: 'both',
    city: '',
    state: 'NY',
    trialSessionFree: false,
  })

  useEffect(() => {
    // Try to load existing profile
    fetch('/api/tutors?limit=1')
      .then((r) => r.json())
      .then((json) => {
        const profile = json.data?.[0]
        if (profile && (profile.userId === session?.id || profile.id === session?.id)) {
          setTutorId(profile._id)
          setForm({
            headline: profile.headline || '',
            bio: profile.bio || '',
            hourlyRate: String(Math.round((profile.hourlyRate || 7500) / 100)),
            teachingMode: profile.location?.teachingMode || 'both',
            city: profile.location?.city || '',
            state: profile.location?.state || 'NY',
            trialSessionFree: profile.trialSessionFree || false,
          })
          setSelectedSubjects(profile.subjects || [])
        }
      })
      .catch(() => {})
  }, [session])

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    )
  }

  const handleChange = (field: keyof ProfileForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!form.headline || !form.bio || selectedSubjects.length === 0) {
      toast({ title: 'Please fill in all required fields and select at least one subject', variant: 'destructive' })
      return
    }
    if (form.bio.length < 100) {
      toast({ title: 'Bio must be at least 100 characters', variant: 'destructive' })
      return
    }

    setLoading(true)
    const payload = {
      headline: form.headline,
      bio: form.bio,
      subjects: selectedSubjects,
      hourlyRate: Math.round(parseFloat(form.hourlyRate) * 100),
      trialSessionFree: form.trialSessionFree,
      education: [{ institution: 'University', degree: 'Degree', field: selectedSubjects[0] || 'Education' }],
      sessionDurations: [30, 60, 90],
      availability: [],
      location: { city: form.city, state: form.state, country: 'US', timezone: 'America/New_York', teachingMode: form.teachingMode },
    }

    try {
      const method = tutorId ? 'PATCH' : 'POST'
      const url = tutorId ? `/api/tutors/${tutorId}` : '/api/tutors'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        const errMsg = typeof json.error === 'object' ? JSON.stringify(json.error) : json.error
        toast({ title: 'Failed to save profile', description: errMsg, variant: 'destructive' })
        return
      }
      if (!tutorId && (json.data?.id || json.data?._id)) setTutorId(json.data.id || json.data._id)
      toast({ title: 'Profile saved!', description: 'Your tutor profile has been updated.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-800">
        {tutorId ? 'Edit Profile' : 'Create Tutor Profile'}
      </h1>

      <Card>
        <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">Professional Headline *</label>
            <Input
              placeholder="e.g., PhD Mathematician | 10+ Years Teaching Calculus"
              value={form.headline}
              onChange={(e) => handleChange('headline', e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Bio (min 100 characters) *</label>
            <textarea
              value={form.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              rows={5}
              placeholder="Describe your teaching experience, approach, and what makes you unique..."
              className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
            />
            <p className="text-xs text-neutral-400 mt-1">{form.bio.length}/5000 characters</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Subjects You Teach *</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {COMMON_SUBJECTS.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => toggleSubject(subject)}
                className={`px-3 py-1.5 rounded-full border text-sm capitalize transition-colors ${
                  selectedSubjects.includes(subject)
                    ? 'bg-primary text-white border-primary'
                    : 'border-border text-neutral-600 hover:border-primary'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
          <p className="text-xs text-neutral-400 mt-2">{selectedSubjects.length} subject(s) selected</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Pricing & Sessions</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1">Hourly Rate (USD) *</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-neutral-400">$</span>
                <Input
                  type="number"
                  min={15}
                  max={500}
                  value={form.hourlyRate}
                  onChange={(e) => handleChange('hourlyRate', e.target.value)}
                  className="pl-7"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Teaching Mode</label>
              <select
                value={form.teachingMode}
                onChange={(e) => handleChange('teachingMode', e.target.value)}
                className="w-full h-10 px-3 border border-border rounded-lg text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="online">Online Only</option>
                <option value="in-person">In-Person Only</option>
                <option value="both">Both</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.trialSessionFree}
              onChange={(e) => handleChange('trialSessionFree', e.target.checked)}
              className="rounded border-border"
            />
            <span className="text-sm text-neutral-600">Offer a free first session to attract new students</span>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Location</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium block mb-1">City</label>
            <Input
              placeholder="New York"
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">State</label>
            <select
              value={form.state}
              onChange={(e) => handleChange('state', e.target.value)}
              className="w-full h-10 px-3 border border-border rounded-lg text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      <Button size="lg" loading={loading} onClick={handleSave}>
        {tutorId ? 'Update Profile' : 'Create Profile'}
      </Button>
    </div>
  )
}
