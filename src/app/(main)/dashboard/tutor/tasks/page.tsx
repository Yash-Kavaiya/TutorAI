import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { col, fromDocs } from '@/lib/firebase/db'
import { Coins, ArrowRight, CheckCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatTimeAgo } from '@/lib/utils/formatters'

export const metadata = { title: 'Task Marketplace | TutorAI' }

const TYPE_EMOJI: Record<string, string> = {
  homework: '📚', lesson: '🎓', lecture: '🎤', session: '📅',
}

const APP_STATUS: Record<string, { label: string; color: string }> = {
  pending:  { label: 'Pending',  color: 'bg-yellow-50 text-yellow-700' },
  accepted: { label: 'Accepted', color: 'bg-green-50 text-green-700' },
  rejected: { label: 'Rejected', color: 'bg-red-50 text-red-600' },
  withdrawn:{ label: 'Withdrawn',color: 'bg-neutral-100 text-neutral-500' },
}

export default async function TutorTasksPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (session.user.role !== 'tutor' && session.user.role !== 'admin') redirect('/dashboard/student/tasks')

  const [openSnap, appSnap] = await Promise.all([
    col.tasks().where('status', '==', 'open').orderBy('createdAt', 'desc').limit(20).get(),
    col.taskApplications().where('tutorId', '==', session.user.id).orderBy('createdAt', 'desc').limit(20).get(),
  ])
  const openTasks      = fromDocs(openSnap) as Record<string, unknown>[]
  const myApplications = fromDocs(appSnap) as Record<string, unknown>[]

  const acceptedCount = myApplications.filter((a) => a.status === 'accepted').length
  const pendingCount = myApplications.filter((a) => a.status === 'pending').length

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">Task Marketplace</h1>
          <p className="text-neutral-500 text-sm mt-1">Browse open tasks and apply to earn coins</p>
        </div>
        <Link href="/tasks">
          <Button variant="outline" className="flex items-center gap-1.5">
            Browse All <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'My Applications', count: myApplications.length, icon: Clock, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Pending', count: pendingCount, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Accepted', count: acceptedCount, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-white p-4">
            <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
            <div className="text-2xl font-bold text-neutral-800">{s.count}</div>
            <div className="text-xs text-neutral-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* My Applications */}
      <div>
        <h2 className="text-lg font-bold text-neutral-800 mb-4">My Applications</h2>
        {myApplications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-neutral-500 text-sm">
            No applications yet. Browse open tasks and start applying!
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 border-b border-border">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-600">Task</th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-600">Type</th>
                  <th className="text-center px-4 py-3 font-semibold text-neutral-600">My Bid</th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-600">Applied</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {myApplications.map((app) => {
                  const taskId = app.taskId as string
                  const statusConf = APP_STATUS[app.status as string] || { label: String(app.status), color: 'bg-neutral-100 text-neutral-500' }
                  return (
                    <tr key={String(app.id)} className="hover:bg-neutral-50">
                      <td className="px-4 py-3">
                        <Link href={`/tasks/${taskId}`} className="font-medium text-neutral-800 hover:text-primary">
                          {(app.taskTitle as string) || 'Task'}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-base">{TYPE_EMOJI[(app.taskType as string)] || '📋'}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1 font-bold text-accent-dark">
                          <Coins className="h-3.5 w-3.5 text-yellow-500" />
                          {app.proposedCoins as number}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusConf.color}`}>
                          {statusConf.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-400">
                        {formatTimeAgo(new Date(app.createdAt as string))}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/tasks/${taskId}`}>
                          <Button size="sm" variant="outline">View</Button>
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Open Tasks */}
      <div>
        <h2 className="text-lg font-bold text-neutral-800 mb-4">Latest Open Tasks</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {openTasks.slice(0, 6).map((task) => (
            <Link
              key={String(task.id)}
              href={`/tasks/${task.id}`}
              className="rounded-xl border border-border bg-white p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-lg">{TYPE_EMOJI[task.type as string] || '📋'}</span>
                <div className="flex items-center gap-1 font-bold text-sm text-accent-dark">
                  <Coins className="h-4 w-4 text-yellow-500" />
                  {task.coinBudget as number}
                </div>
              </div>
              <p className="font-semibold text-sm text-neutral-800 line-clamp-1 mb-1">{task.title as string}</p>
              <p className="text-xs text-neutral-500 line-clamp-2 mb-3">{task.description as string}</p>
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <Badge variant="outline" className="text-xs">{task.subject as string}</Badge>
                <span>{formatTimeAgo(new Date(task.createdAt as string))}</span>
              </div>
            </Link>
          ))}
        </div>
        {openTasks.length > 6 && (
          <div className="text-center mt-4">
            <Link href="/tasks">
              <Button variant="outline">View All {openTasks.length}+ Open Tasks</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
