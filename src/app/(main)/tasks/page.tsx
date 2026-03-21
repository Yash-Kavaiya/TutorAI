import { Suspense } from 'react'
import Link from 'next/link'
import { Plus, Coins } from 'lucide-react'
import { auth } from '@/auth'
import TaskCard from '@/components/tasks/TaskCard'
import TaskFilters from '@/components/tasks/TaskFilters'
import { Button } from '@/components/ui/button'
import { col, fromDocs } from '@/lib/firebase/db'

export const metadata = { title: 'Task Marketplace | TutorAI' }

interface PageProps {
  searchParams: Record<string, string>
}

export default async function TasksPage({ searchParams }: PageProps) {
  const session = await auth()
  const status  = searchParams.status || 'open'
  const type    = searchParams.type || ''
  const level   = searchParams.level || ''
  const page    = Math.max(1, parseInt(searchParams.page || '1'))
  const limit   = 12

  let query = col.tasks().where('status', '==', status)
  if (type)  query = query.where('type',  '==', type)
  if (level) query = query.where('level', '==', level)

  const snap    = await query.orderBy('createdAt', 'desc').get()
  let tasks     = fromDocs(snap) as Record<string, unknown>[]

  const total     = tasks.length
  const totalPages = Math.ceil(total / limit)
  tasks = tasks.slice((page - 1) * limit, page * limit)

  return (
    <div className="container-main py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">Task Marketplace</h1>
          <p className="text-neutral-500 text-sm mt-1">
            {total} open task{total !== 1 ? 's' : ''} — students need your help
          </p>
        </div>
        {session?.user?.role === 'student' && (
          <Link href="/tasks/new">
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Post a Task
            </Button>
          </Link>
        )}
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className="w-56 shrink-0 hidden md:block">
          <div className="sticky top-24 bg-white rounded-2xl border border-border p-5">
            <Suspense fallback={null}>
              <TaskFilters />
            </Suspense>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1">
          {tasks.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="text-lg font-bold text-neutral-700 mb-1">No tasks found</h3>
              <p className="text-neutral-500 text-sm mb-6">Try adjusting your filters or check back later.</p>
              {session?.user?.role === 'student' && (
                <Link href="/tasks/new">
                  <Button>Post the First Task</Button>
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tasks.map((task) => (
                  <TaskCard
                    key={String(task.id)}
                    task={{
                      _id: String(task.id),
                      title: task.title as string,
                      description: task.description as string,
                      subject: task.subject as string,
                      type: task.type as 'homework' | 'lesson' | 'lecture' | 'session',
                      level: task.level as string,
                      coinBudget: task.coinBudget as number,
                      deadline: task.deadline as string | undefined,
                      status: task.status as string,
                      applicantCount: task.applicantCount as number,
                      createdAt: task.createdAt as string,
                    }}
                    showApplyButton={session?.user?.role === 'tutor'}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={`/tasks?${new URLSearchParams({ ...searchParams, page: String(p) })}`}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                        p === page
                          ? 'bg-primary text-white'
                          : 'border border-border hover:bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* CTA for tutors not logged in */}
      {!session && (
        <div className="mt-12 rounded-2xl bg-primary/5 border border-primary/20 p-8 text-center">
          <Coins className="h-10 w-10 text-yellow-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-neutral-800 mb-2">Earn coins by helping students</h2>
          <p className="text-neutral-500 text-sm mb-4">Register as a tutor to apply for tasks and earn coins.</p>
          <Link href="/register"><Button>Become a Tutor</Button></Link>
        </div>
      )}
    </div>
  )
}
