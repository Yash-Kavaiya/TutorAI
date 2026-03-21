'use client'

import Link from 'next/link'
import { Coins, Clock, Users, BookOpen, GraduationCap, Mic, Calendar } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatTimeAgo } from '@/lib/utils/formatters'

const TYPE_CONFIG = {
  homework:  { label: 'Homework',  icon: BookOpen,      color: 'bg-primary/10 text-primary',     badge: 'default' as const },
  lesson:    { label: 'Lesson',    icon: GraduationCap, color: 'bg-green-50 text-green-700',     badge: 'success' as const },
  lecture:   { label: 'Lecture',   icon: Mic,           color: 'bg-accent/20 text-accent-dark',  badge: 'accent' as const },
  session:   { label: 'Session',   icon: Calendar,      color: 'bg-secondary/10 text-secondary', badge: 'secondary' as const },
}

const LEVEL_LABEL: Record<string, string> = {
  elementary: 'Elementary',
  middle: 'Middle School',
  high: 'High School',
  college: 'College',
  adult: 'Adult',
}

interface TaskCardProps {
  task: {
    _id: string
    title: string
    description: string
    subject: string
    type: keyof typeof TYPE_CONFIG
    level: string
    coinBudget: number
    deadline?: string
    status: string
    applicantCount: number
    createdAt: string
    studentId?: { name?: string; avatar?: string }
  }
  showApplyButton?: boolean
  compact?: boolean
}

export default function TaskCard({ task, showApplyButton = true, compact = false }: TaskCardProps) {
  const typeConf = TYPE_CONFIG[task.type] || TYPE_CONFIG.homework
  const TypeIcon = typeConf.icon

  return (
    <div className="rounded-xl border border-border bg-white p-5 hover:shadow-md transition-shadow flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${typeConf.color}`}>
          <TypeIcon className="h-3.5 w-3.5" />
          {typeConf.label}
        </div>
        <div className="flex items-center gap-1 text-sm font-bold text-accent-dark">
          <Coins className="h-4 w-4 text-yellow-500" />
          {task.coinBudget} coins
        </div>
      </div>

      {/* Title */}
      <div>
        <Link href={`/tasks/${task._id}`} className="font-semibold text-neutral-800 hover:text-primary transition-colors line-clamp-2">
          {task.title}
        </Link>
        {!compact && (
          <p className="text-sm text-neutral-500 mt-1 line-clamp-2">{task.description}</p>
        )}
      </div>

      {/* Tags row */}
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="outline" className="text-xs">{task.subject}</Badge>
        <Badge variant="outline" className="text-xs text-neutral-400">{LEVEL_LABEL[task.level] || task.level}</Badge>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-neutral-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {task.applicantCount} applied
          </span>
          {task.deadline && (
            <span className="flex items-center gap-1 text-secondary">
              <Clock className="h-3.5 w-3.5" />
              Due {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
        <span>{formatTimeAgo(new Date(task.createdAt))}</span>
      </div>

      {showApplyButton && task.status === 'open' && (
        <Link href={`/tasks/${task._id}`}>
          <Button size="sm" className="w-full">Apply for Task</Button>
        </Link>
      )}
    </div>
  )
}
