'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sparkles, Plus, Minus, BookOpen, Clock, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { lessonPlanSchema, type LessonPlanInput } from '@/lib/validations/ai'
import { toast } from '@/hooks/useToast'
import type { GeneratedLessonPlan } from '@/lib/ai/lessonPlan'
import { formatDuration } from '@/lib/utils/formatters'

export default function LessonPlanGenerator() {
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedLessonPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [objectives, setObjectives] = useState([''])

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<LessonPlanInput>({
    resolver: zodResolver(lessonPlanSchema),
    defaultValues: {
      studentLevel: 'intermediate',
      duration: 60,
      learningObjectives: [''],
    },
  })

  const addObjective = () => {
    if (objectives.length < 10) {
      const updated = [...objectives, '']
      setObjectives(updated)
      setValue('learningObjectives', updated)
    }
  }

  const removeObjective = (index: number) => {
    if (objectives.length > 1) {
      const updated = objectives.filter((_, i) => i !== index)
      setObjectives(updated)
      setValue('learningObjectives', updated)
    }
  }

  const updateObjective = (index: number, value: string) => {
    const updated = [...objectives]
    updated[index] = value
    setObjectives(updated)
    setValue('learningObjectives', updated)
  }

  const onSubmit = async (data: LessonPlanInput) => {
    const filteredData = {
      ...data,
      learningObjectives: objectives.filter((o) => o.trim()),
    }
    if (filteredData.learningObjectives.length === 0) {
      toast({ title: 'Add at least one learning objective', variant: 'destructive' })
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/ai/lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filteredData),
      })
      const json = await res.json()
      if (!res.ok) {
        toast({ title: 'Failed to generate plan', description: json.error, variant: 'destructive' })
        return
      }
      setGeneratedPlan(json.data.plan)
    } finally {
      setLoading(false)
    }
  }

  if (generatedPlan) {
    return <LessonPlanDisplay plan={generatedPlan} onReset={() => setGeneratedPlan(null)} />
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-neutral-800 mb-1 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
          AI Lesson Planner
        </h2>
        <p className="text-sm text-neutral-500">Generate a personalized lesson plan in seconds.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="subject" className="text-sm font-medium">Subject</label>
            <Input id="subject" placeholder="e.g., Algebra" {...register('subject')} error={errors.subject?.message} />
            {errors.subject && <p className="text-xs text-secondary" role="alert">{errors.subject.message}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="topic" className="text-sm font-medium">Topic</label>
            <Input id="topic" placeholder="e.g., Quadratic Equations" {...register('topic')} error={errors.topic?.message} />
            {errors.topic && <p className="text-xs text-secondary" role="alert">{errors.topic.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Student Level</label>
            <div className="flex gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setValue('studentLevel', level)}
                  className={`flex-1 py-2 rounded-lg border text-sm capitalize transition-colors ${
                    watch('studentLevel') === level
                      ? 'bg-primary text-white border-primary'
                      : 'border-border text-neutral-600 hover:border-primary'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Duration</label>
            <div className="flex gap-2">
              {[30, 60, 90].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setValue('duration', d)}
                  className={`flex-1 py-2 rounded-lg border text-sm transition-colors ${
                    watch('duration') === d
                      ? 'bg-primary text-white border-primary'
                      : 'border-border text-neutral-600 hover:border-primary'
                  }`}
                >
                  {d} min
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Learning Objectives</label>
            <button type="button" onClick={addObjective} className="text-xs text-primary hover:underline flex items-center gap-1">
              <Plus className="h-3 w-3" /> Add objective
            </button>
          </div>
          {objectives.map((obj, i) => (
            <div key={i} className="flex gap-2">
              <Input
                placeholder={`Objective ${i + 1}`}
                value={obj}
                onChange={(e) => updateObjective(i, e.target.value)}
              />
              {objectives.length > 1 && (
                <button type="button" onClick={() => removeObjective(i)} className="p-2 text-neutral-400 hover:text-secondary">
                  <Minus className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="specialNeeds" className="text-sm font-medium">Special Considerations (optional)</label>
          <Input id="specialNeeds" placeholder="e.g., dyslexia, visual learner, advanced student" {...register('specialNeeds')} />
        </div>

        <Button type="submit" className="w-full gap-2" loading={loading} size="lg">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          Generate Lesson Plan
        </Button>
      </form>
    </div>
  )
}

function LessonPlanDisplay({ plan, onReset }: { plan: GeneratedLessonPlan; onReset: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-neutral-800">{plan.title}</h2>
        <Button variant="outline" size="sm" onClick={onReset}>
          Generate New Plan
        </Button>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4">
          <p className="text-sm text-neutral-700 leading-relaxed">{plan.overview}</p>
        </CardContent>
      </Card>

      {plan.objectives?.length > 0 && (
        <div>
          <h3 className="font-semibold text-neutral-800 mb-2 flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" aria-hidden="true" />
            Learning Objectives
          </h3>
          <ul className="space-y-1">
            {plan.objectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-neutral-600">
                <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                {obj}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="font-semibold text-neutral-800 mb-3 flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
          Lesson Structure
        </h3>
        <div className="space-y-3">
          {plan.sections?.map((section, i) => (
            <Card key={i}>
              <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{section.sectionTitle}</CardTitle>
                  <Badge variant="outline">{formatDuration(section.duration)}</Badge>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                {section.activities?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1">Activities</p>
                    <ul className="space-y-1">
                      {section.activities.map((a, j) => (
                        <li key={j} className="text-sm text-neutral-600 flex items-start gap-2">
                          <span className="text-primary shrink-0">•</span>{a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {section.materials?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1">Materials</p>
                    <div className="flex flex-wrap gap-1.5">
                      {section.materials.map((m, j) => (
                        <Badge key={j} variant="outline" className="text-xs">{m}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {plan.homework && (
        <div>
          <h3 className="font-semibold text-neutral-800 mb-2 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
            Homework
          </h3>
          <p className="text-sm text-neutral-600 bg-neutral-50 p-3 rounded-lg">{plan.homework}</p>
        </div>
      )}

      {plan.resources?.length > 0 && (
        <div>
          <h3 className="font-semibold text-neutral-800 mb-2">Resources</h3>
          <div className="flex flex-wrap gap-2">
            {plan.resources.map((r, i) => (
              <Badge key={i} variant="secondary" className="gap-1">
                {r.type === 'video' ? '▶️' : r.type === 'article' ? '📄' : '✏️'}
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {r.title}
                  </a>
                ) : r.title}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {plan.teachingTips && (
        <Card className="bg-accent/10 border-accent/30">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide mb-1">Teaching Tips</p>
            <p className="text-sm text-neutral-700">{plan.teachingTips}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
