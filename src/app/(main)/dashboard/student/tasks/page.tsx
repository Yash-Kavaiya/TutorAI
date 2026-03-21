import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { col, fromDocs } from '@/lib/firebase/db'
import { Plus, Coins, Clock, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatTimeAgo } from '@/lib/utils/formatters'

export const metadata = { title: 'My Tasks | TutorAI' }

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  open:        { label: 'Open',        color: 'bg-green-50 text-green-700' },
  'in-progress':{ label: 'In Progress', color: 'bg-blue-50 text-blue-700' },
  completed:   { label: 'Completed',   color: 'bg-neutral-100 text-neutral-600' },
  cancelled:   { label: 'Cancelled',   color: 'bg-red-50 text-red-600' },
  expired:     { label: 'Expired',     color: 'bg-neutral-50 text-neutral-400' },
}

const TYPE_EMOJI: Record<string, string> = {
  homework: '📚', lesson: '🎓', lecture: '🎤', session: '📅',
}

export default async function StudentTasksPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const snap  = await col.tasks().where('studentId', '==', session.user.id).orderBy('createdAt', 'desc').get()
  const tasks = fromDocs(snap) as Record<string, unknown>[]

  const open = tasks.filter((t) => t.status === 'open').length
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length
  const completed = tasks.filter((t) => t.status === 'completed').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">My Tasks</h1>
          <p className="text-neutral-500 text-sm mt-1">Track all your posted homework and tutor requests</p>
        </div>
        <Link href="/tasks/new">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Post New Task
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Open', count: open, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'In Progress', count: inProgress, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Completed', count: completed, color: 'text-neutral-500', bg: 'bg-neutral-100' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl ${s.bg} p-4 text-center`}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-xs text-neutral-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-lg font-bold text-neutral-700 mb-2">No tasks yet</h3>
          <p className="text-neutral-500 text-sm mb-6">Post your first task and get help from expert tutors.</p>
          <Link href="/tasks/new"><Button>Post a Task</Button></Link>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden bg-white">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-neutral-600">Task</th>
                <th className="text-left px-4 py-3 font-semibold text-neutral-600">Type</th>
                <th className="text-center px-4 py-3 font-semibold text-neutral-600">Budget</th>
                <th className="text-center px-4 py-3 font-semibold text-neutral-600">Applied</th>
                <th className="text-left px-4 py-3 font-semibold text-neutral-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-neutral-600">Posted</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tasks.map((task) => {
                const statusConf = STATUS_CONFIG[task.status as string] || STATUS_CONFIG.open
                return (
                  <tr key={String(task.id)} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="font-medium text-neutral-800 hover:text-primary line-clamp-1"
                      >
                        {task.title as string}
                      </Link>
                      <p className="text-xs text-neutral-400">{task.subject as string}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-base">{TYPE_EMOJI[task.type as string] || '📋'}</span>
                      <span className="text-xs text-neutral-500 ml-1 capitalize">{task.type as string}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1 font-bold text-accent-dark">
                        <Coins className="h-3.5 w-3.5 text-yellow-500" />
                        {task.coinBudget as number}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-neutral-600">
                        <Users className="h-3.5 w-3.5" />
                        {task.applicantCount as number}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusConf.color}`}>
                        {statusConf.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-400">
                      {formatTimeAgo(new Date(task.createdAt as string))}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/tasks/${task.id}`}>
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
  )
}
