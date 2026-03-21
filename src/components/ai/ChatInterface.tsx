'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Trash2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ChatMessage from './ChatMessage'
import { useAIChat } from '@/hooks/useAIChat'
import { cn } from '@/lib/utils/cn'

const SUGGESTED_QUESTIONS = [
  "Explain the Pythagorean theorem with an example",
  "How do I balance chemical equations?",
  "What caused the American Civil War?",
  "Help me understand photosynthesis",
  "How do I write a strong thesis statement?",
  "Explain derivatives in calculus",
]

export default function ChatInterface() {
  const { messages, isLoading, sendMessage, clearChat } = useAIChat()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!input.trim() || isLoading) return
    sendMessage(input)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-semibold text-neutral-800">AI Homework Helper</h2>
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
            Online
          </span>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearChat} className="text-neutral-400 hover:text-secondary gap-1">
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-8">
            <Sparkles className="h-12 w-12 text-primary/30 mb-4" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-neutral-700 mb-2">
              Ask me anything!
            </h3>
            <p className="text-sm text-neutral-400 mb-6 max-w-sm">
              I&apos;m your 24/7 AI tutor. I can help with math, science, English, history, and more.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-left text-xs px-3 py-2.5 rounded-xl border border-border hover:border-primary hover:bg-primary/5 text-neutral-600 hover:text-primary transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, index) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                isStreaming={isLoading && index === messages.length - 1 && msg.role === 'assistant'}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question... (Enter to send, Shift+Enter for new line)"
            className={cn(
              'flex-1 resize-none rounded-xl border border-border px-3 py-2.5 text-sm',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              'min-h-[44px] max-h-32 scrollbar-thin'
            )}
            rows={1}
            disabled={isLoading}
            aria-label="Your message"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="h-11 w-11 shrink-0"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-neutral-400 mt-2 text-center">
          AI can make mistakes. Always verify important information with your tutor or textbook.
        </p>
      </div>
    </div>
  )
}
