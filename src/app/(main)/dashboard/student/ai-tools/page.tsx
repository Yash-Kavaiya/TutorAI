import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

const LessonPlanGenerator = dynamic(() => import('@/components/ai/LessonPlanGenerator'), {
  loading: () => (
    <div className="flex justify-center py-16">
      <LoadingSpinner size="lg" label="Loading lesson planner..." />
    </div>
  ),
  ssr: false,
})

const ChatInterface = dynamic(() => import('@/components/ai/ChatInterface'), {
  loading: () => (
    <div className="flex justify-center py-16">
      <LoadingSpinner size="lg" label="Loading AI chat..." />
    </div>
  ),
  ssr: false,
})

export const metadata: Metadata = {
  title: 'AI Tools',
  description: 'AI-powered homework help and lesson planner for students.',
}

export default async function StudentAIToolsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">AI Learning Tools</h1>
        <p className="text-neutral-500 mt-1">Supercharge your learning with AI-powered tools.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Chat */}
        <div className="bg-white rounded-2xl border border-border shadow-sm h-[600px] overflow-hidden">
          <ChatInterface />
        </div>

        {/* Lesson Planner */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-6 overflow-y-auto max-h-[600px]">
          <LessonPlanGenerator />
        </div>
      </div>
    </div>
  )
}
