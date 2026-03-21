import { BookOpen, User } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { ChatMessage as ChatMessageType } from '@/hooks/useAIChat'

interface ChatMessageProps {
  message: ChatMessageType
  isStreaming?: boolean
}

export default function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
      role="article"
      aria-label={`${isUser ? 'Your' : 'AI'} message`}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1',
          isUser ? 'bg-primary text-white' : 'bg-secondary text-white'
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-primary text-white rounded-tr-none'
            : 'bg-neutral-100 text-neutral-800 rounded-tl-none'
        )}
      >
        {message.content || (isStreaming ? '' : '...')}
        {isStreaming && !message.content && (
          <span className="inline-flex gap-1 ml-1" aria-label="Typing">
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </span>
        )}
      </div>
    </div>
  )
}
