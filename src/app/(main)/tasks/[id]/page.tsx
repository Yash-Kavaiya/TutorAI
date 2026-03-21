'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import {
  Coins, Clock, Users, BookOpen, GraduationCap, Mic, Calendar,
  CheckCircle, XCircle, ArrowLeft, Tag
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import ApplicationForm from '@/components/tasks/ApplicationForm'
import ApplicationList from '@/components/tasks/ApplicationList'
import { formatTimeAgo } from '@/lib/utils/formatters'
import { toast } from '@/hooks/useToast'
import Link from 'next/link'

const TYPE_CONFIG = {
  homework:  { label: 'Homework',  icon: BookOpen,      color: 'bg-primary/10 text-primary' },
  lesson:    { label: 'Lesson',    icon: GraduationCap, color: 'bg-green-50 text-green-700' },
  lecture:   { label: 'Lecture',   icon: Mic,           color: 'bg-accent/20 text-accent-dark' },
  session:   { label: 'Session',   icon: Calendar,      color: 'bg-secondary/10 text-secondary' },
}

const LEVEL_LABEL: Record<string, string> = {
  elementary: 'Elementary', middle: 'Middle School', high: 'High School',
  college: 'College', adult: 'Adult',
}

const STATUS_STYLE: Record<string, string> = {
  open: 'bg-green-50 text-green-700',
  'in-progress': 'bg-blue-50 text-blue-700',
  completed: 'bg-neutral-100 text-neutral-600',
  cancelled: 'bg-red-50 text-red-600',
  expired: 'bg-neutral-100 text-neutral-500',
}

interface Task {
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
  tags: string[]
  createdAt: string
  studentId?: { _id: string; name?: string }
  acceptedTutorId?: { _id: string; name?: string }
}

interface Application {
  _id: string
  tutorId: { _id: string; name?: string; avatar?: string } | null
  message: string
  proposedCoins: number
  estimatedDuration: number
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'
  createdAt: string
}

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user: session } = useAuth()
  
  const router = useRouter()
  const [task, setTask] = useState<Task | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [myApplication, setMyApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [showApplyForm, setShowApplyForm] = useState(false)
  const [actioning, setActioning] = useState(false)

  const fetchTask = useCallback(async () => {
    const [taskRes, appRes] = await Promise.all([
      fetch(`/api/tasks/${id}`),
      session ? fetch(`/api/tasks/${id}/applications`) : Promise.resolve(null),
    ])
    const taskData = await taskRes.json()
    if (taskData.success) setTask(taskData.data)

    if (appRes) {
      const appData = await appRes.json()
      if (appData.success) {
        setApplications(appData.data)
        if (session?.role === 'tutor') {
          setMyApplication(appData.data[0] || null)
        }
      }
    }
    setLoading(false)
  }, [id, session])

  useEffect(() => { fetchTask() }, [fetchTask])

  async function cancelTask() {
    setActioning(true)
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error?.toString() || 'Failed')
      toast({ title: 'Task cancelled', description: 'Coins have been refunded to your wallet.' })
      fetchTask()
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'destructive' })
    } finally {
      setActioning(false)
    }
  }

  async function completeTask() {
    setActioning(true)
    try {
      const acceptedApp = applications.find((a) => a.status === 'accepted')
      if (!acceptedApp) { toast({ title: 'No accepted tutor', variant: 'destructive' }); return }
      const res = await fetch(`/api/tasks/${id}/applications`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: acceptedApp._id, action: 'complete' }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error?.toString() || 'Failed')
      toast({ title: '✅ Task completed!', description: `${task?.coinBudget} coins paid to tutor.` })
      fetchTask()
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'destructive' })
    } finally {
      setActioning(false)
    }
  }

  if (loading) {
    return (
      <div className="container-main py-8 max-w-4xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral-200 rounded w-3/4" />
          <div className="h-4 bg-neutral-100 rounded w-1/2" />
          <div className="h-48 bg-neutral-100 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!task) {
    return (
      <div className="container-main py-8 text-center">
        <p className="text-neutral-500">Task not found.</p>
        <Link href="/tasks"><Button variant="outline" className="mt-4">Back to Marketplace</Button></Link>
      </div>
    )
  }

  const typeConf = TYPE_CONFIG[task.type] || TYPE_CONFIG.homework
  const TypeIcon = typeConf.icon
  const isOwner = session?.id === task.studentId
  const isTutor = session?.role === 'tutor'
  const canApply = isTutor && task.status === 'open' && !myApplication

  return (
    <div className="container-main py-8 max-w-4xl">
      <Link href="/tasks" className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${typeConf.color}`}>
                <TypeIcon className="h-4 w-4" />
                {typeConf.label}
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_STYLE[task.status]}`}>
                {task.status}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-neutral-800 mb-2">{task.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-500">
              <Badge variant="outline">{task.subject}</Badge>
              <Badge variant="outline">{LEVEL_LABEL[task.level] || task.level}</Badge>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {task.applicantCount} applicant{task.applicantCount !== 1 ? 's' : ''}
              </span>
              <span>{formatTimeAgo(new Date(task.createdAt))}</span>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-xl border border-border p-5 bg-white">
            <h2 className="font-semibold text-neutral-700 mb-3">Task Description</h2>
            <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">{task.description}</p>
          </div>

          {/* Tags */}
          {task.tags?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="h-4 w-4 text-neutral-400" />
              {task.tags.map((tag) => (
                <span key={tag} className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          )}

          {/* Applications */}
          <div className="rounded-xl border border-border p-5 bg-white">
            <h2 className="font-semibold text-neutral-700 mb-4">
              Applications ({applications.length})
            </h2>
            <ApplicationList
              taskId={id}
              applications={applications}
              taskStatus={task.status}
              isOwner={isOwner}
              onUpdate={fetchTask}
            />
          </div>

          {/* Apply form */}
          {canApply && (
            <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-neutral-800">Apply for this Task</h2>
                <button
                  onClick={() => setShowApplyForm((v) => !v)}
                  className="text-sm text-primary underline underline-offset-2"
                >
                  {showApplyForm ? 'Hide' : 'Show form'}
                </button>
              </div>
              {showApplyForm && (
                <ApplicationForm
                  taskId={id}
                  coinBudget={task.coinBudget}
                  onSuccess={() => { setShowApplyForm(false); fetchTask() }}
                />
              )}
              {!showApplyForm && (
                <Button onClick={() => setShowApplyForm(true)} className="w-full">
                  Apply for Task
                </Button>
              )}
            </div>
          )}

          {myApplication && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-700">
                ✅ You applied for this task — status: <span className="capitalize">{myApplication.status}</span>
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Coin Budget */}
          <div className="rounded-xl border border-border bg-white p-5">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Task Budget</p>
            <div className="flex items-center gap-2">
              <Coins className="h-6 w-6 text-yellow-500" />
              <span className="text-3xl font-extrabold text-neutral-800">{task.coinBudget}</span>
              <span className="text-neutral-500">coins</span>
            </div>
            <p className="text-xs text-neutral-400 mt-2">≈ ${(task.coinBudget * 0.1).toFixed(2)} USD value</p>
          </div>

          {/* Deadline */}
          {task.deadline && (
            <div className="rounded-xl border border-border bg-white p-5">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Deadline</p>
              <div className="flex items-center gap-2 text-sm text-secondary font-semibold">
                <Clock className="h-4 w-4" />
                {new Date(task.deadline).toLocaleDateString('en-US', {
                  month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </div>
            </div>
          )}

          {/* Posted by */}
          <div className="rounded-xl border border-border bg-white p-5">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Posted by</p>
            <p className="text-sm font-medium text-neutral-700">{task.studentId?.name || 'Student'}</p>
          </div>

          {/* Owner actions */}
          {isOwner && (
            <div className="space-y-2">
              {task.status === 'in-progress' && (
                <Button
                  onClick={completeTask}
                  loading={actioning}
                  className="w-full flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4" />
                  Mark as Completed
                </Button>
              )}
              {task.status === 'open' && (
                <Button
                  onClick={cancelTask}
                  loading={actioning}
                  variant="outline"
                  className="w-full flex items-center gap-2 text-secondary border-secondary/30 hover:bg-secondary/5"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Task
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
