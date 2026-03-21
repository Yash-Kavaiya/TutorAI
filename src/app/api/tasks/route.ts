import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDocs, nowIso } from '@/lib/firebase/db'
import { escrowCoins, getOrCreateWallet } from '@/lib/coins/wallet'
import { sanitizeText } from '@/lib/utils/sanitize'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type      = searchParams.get('type') || ''
    const subject   = searchParams.get('subject') || ''
    const level     = searchParams.get('level') || ''
    const status    = searchParams.get('status') || 'open'
    const page      = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit     = Math.min(50, parseInt(searchParams.get('limit') || '20'))

    let query = col.tasks().where('status', '==', status)
    if (type)    query = query.where('type', '==', type)
    if (level)   query = query.where('level', '==', level)

    const snap  = await query.orderBy('createdAt', 'desc').get()
    let tasks   = fromDocs(snap)

    // Client-side filters (Firestore compound inequality limits)
    if (subject) {
      const lower = subject.toLowerCase()
      tasks = tasks.filter((t: Record<string, unknown>) => String(t.subject || '').toLowerCase().includes(lower))
    }

    const total = tasks.length
    const paged = tasks.slice((page - 1) * limit, page * limit)

    return NextResponse.json({
      success: true,
      data: paged,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'student' && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Only students can post tasks' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { title, description, subject, type, level, coinBudget, deadline } = body

    if (!title || !description || !subject || !type || !coinBudget) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    // Check student has enough coins
    const wallet = await getOrCreateWallet(session.user.id)
    if (wallet.balance < coinBudget) {
      return NextResponse.json(
        { success: false, error: `Insufficient coins. You have ${wallet.balance}, task requires ${coinBudget}.` },
        { status: 400 }
      )
    }

    const taskData = {
      title,
      description:    sanitizeText(description),
      subject,
      type,
      level:          level || 'any',
      coinBudget:     Number(coinBudget),
      deadline:       deadline || null,
      studentId:      session.user.id,
      status:         'open',
      applicantCount: 0,
      createdAt:      nowIso(),
      updatedAt:      nowIso(),
    }

    const ref = await col.tasks().add(taskData)
    // Lock coins in escrow
    await escrowCoins(session.user.id, Number(coinBudget), ref.id)

    return NextResponse.json({ success: true, data: { id: ref.id, ...taskData } }, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
