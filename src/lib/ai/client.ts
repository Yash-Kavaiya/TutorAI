import Anthropic from '@anthropic-ai/sdk'

export const AI_MODEL = 'claude-sonnet-4-6' as const

let anthropic: Anthropic | null = null

export function getAnthropic(): Anthropic {
  if (!anthropic) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('Please add ANTHROPIC_API_KEY to .env.local')
    }
    anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return anthropic
}

export default getAnthropic
