import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { getOrCreateWallet } from '@/lib/coins/wallet'
import PostTaskForm from '@/components/tasks/PostTaskForm'
import { Coins, Info } from 'lucide-react'
import Link from 'next/link'

export const metadata = { title: 'Post a Task | TutorAI' }

export default async function PostTaskPage() {
  const session = await auth()
  if (!session?.user) redirect('/login?callbackUrl=/tasks/new')
  if (session.user.role !== 'student' && session.user.role !== 'admin') redirect('/tasks')

  const wallet = await getOrCreateWallet(session.user.id)

  return (
    <div className="container-main py-8 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Post a Task</h1>
        <p className="text-neutral-500 text-sm mt-1">
          Describe what you need help with — tutors will apply and you pick the best fit.
        </p>
      </div>

      {/* Balance card */}
      <div className="flex items-center gap-3 rounded-xl bg-accent/20 border border-accent/30 px-4 py-3 mb-6">
        <Coins className="h-5 w-5 text-yellow-600 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-neutral-800">
            Your balance: <span className="text-accent-dark">{wallet.balance} coins</span>
          </p>
          <p className="text-xs text-neutral-500">Coins are locked in escrow when you post — refunded if cancelled.</p>
        </div>
        {wallet.balance < 5 && (
          <Link href="/dashboard/student/coins" className="text-xs font-semibold text-primary underline underline-offset-2 shrink-0">
            Buy coins
          </Link>
        )}
      </div>

      {/* How it works */}
      <div className="rounded-xl border border-border bg-neutral-50 p-4 mb-6 space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <Info className="h-4 w-4 text-primary" />
          How it works
        </div>
        <ol className="text-xs text-neutral-500 space-y-1 list-decimal list-inside">
          <li>Post your task with a coin budget — coins are held in escrow</li>
          <li>Tutors browse and apply with a message and their coin bid</li>
          <li>You review applications and accept the best tutor</li>
          <li>Once you mark the task complete, coins transfer to the tutor</li>
          <li>Cancel anytime while the task is still open — coins refunded</li>
        </ol>
      </div>

      <div className="rounded-2xl border border-border bg-white p-6">
        <PostTaskForm coinBalance={wallet.balance} />
      </div>
    </div>
  )
}
