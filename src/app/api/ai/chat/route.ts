import { NextRequest, NextResponse } from 'next/server'
import { streamChatResponse } from '@/lib/ai/chat'
import { chatRequestSchema } from '@/lib/validations/ai'
import { rateLimit, getClientIp } from '@/lib/utils/rateLimit'

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const limitCount = parseInt(process.env.AI_RATE_LIMIT_REQUESTS || '10')
  const limitWindow = parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS || '60000')
  const { success, remaining } = rateLimit(`ai-chat:${ip}`, limitCount, limitWindow)

  if (!success) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded. Please wait a moment before sending another message.' },
      {
        status: 429,
        headers: { 'Retry-After': '60' },
      }
    )
  }

  try {
    const body = await request.json()
    const parsed = chatRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const stream = await streamChatResponse(parsed.data.messages)

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-RateLimit-Remaining': String(remaining),
        'Cache-Control': 'no-cache',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (err) {
    console.error('AI chat error:', err)
    return NextResponse.json({ success: false, error: 'AI service error' }, { status: 500 })
  }
}
