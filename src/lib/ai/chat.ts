import { getAnthropic, AI_MODEL } from './client'
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages'
import { CHAT_SYSTEM_PROMPT } from './prompts'

export async function streamChatResponse(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<ReadableStream<Uint8Array>> {
  const encoder = new TextEncoder()
  const anthropic = getAnthropic()

  const stream = await anthropic.messages.stream({
    model: AI_MODEL,
    max_tokens: 2048,
    system: CHAT_SYSTEM_PROMPT,
    messages: messages as MessageParam[],
  })

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(chunk.delta.text))
          }
        }
        controller.close()
      } catch (err) {
        controller.error(err)
      }
    },
    cancel() {
      stream.abort()
    },
  })
}
