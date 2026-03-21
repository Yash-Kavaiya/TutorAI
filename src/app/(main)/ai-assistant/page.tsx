import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { Sparkles } from 'lucide-react'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

const ChatInterface = dynamic(() => import('@/components/ai/ChatInterface'), {
  loading: () => (
    <div className="flex items-center justify-center h-96">
      <LoadingSpinner size="lg" label="Loading AI assistant..." />
    </div>
  ),
  ssr: false,
})

export const metadata: Metadata = {
  title: 'AI Homework Helper',
  description:
    'Get instant, educational homework help from our AI tutor. Step-by-step explanations for math, science, English, history, and more.',
}

export default function AIAssistantPage() {
  return (
    <div className="container-main py-8 max-w-4xl">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
          <h1 className="text-3xl font-bold text-neutral-800">AI Homework Helper</h1>
        </div>
        <p className="text-neutral-500">
          Ask any academic question and get instant, step-by-step explanations. Free for all users — no account needed.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm h-[600px] overflow-hidden">
        <ChatInterface />
      </div>

      {/* Features info */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        {[
          { emoji: '📐', title: 'Math & Science', desc: 'Step-by-step solutions for algebra, calculus, chemistry, physics, and more.' },
          { emoji: '📚', title: 'Humanities', desc: 'Essay guidance, historical analysis, literary interpretation, and writing tips.' },
          { emoji: '🌐', title: 'All Subjects', desc: 'Computer science, economics, languages, SAT/ACT prep, and beyond.' },
        ].map((item) => (
          <div key={item.title} className="text-center p-4 rounded-xl bg-neutral-50 border border-border">
            <span className="text-3xl block mb-2" role="img" aria-label={item.title}>{item.emoji}</span>
            <h3 className="font-semibold text-neutral-800 mb-1">{item.title}</h3>
            <p className="text-sm text-neutral-500">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
