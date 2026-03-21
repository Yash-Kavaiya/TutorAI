import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getTransactions } from '@/lib/coins/wallet'
import { z } from 'zod'

const schema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.string().optional(),
})

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const parsed = schema.safeParse(Object.fromEntries(searchParams))
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const { page, limit } = parsed.data

  const all   = await getTransactions(session.user.id, 200)
  const total = all.length
  const paged = all.slice((page - 1) * limit, page * limit)

  return NextResponse.json({
    success: true,
    data: paged,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}
