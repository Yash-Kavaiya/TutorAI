import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { col, fromDocs, nowIso } from '@/lib/firebase/db'
import { settleTask } from '@/lib/coins/wallet'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const taskSnap = await col.tasks().doc(params.id).get()
  if (!taskSnap.exists) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  const task = taskSnap.data() as Record<string, unknown>

  let query = col.taskApplications().where('taskId', '==', params.id)
  if (session.user.role === 'tutor') {
    query = query.where('tutorId', '==', session.user.id)
  } else if (task.studentId !== session.user.id && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  const snap = await query.orderBy('createdAt', 'desc').get()
  return NextResponse.json({ success: true, data: fromDocs(snap) })
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'tutor' && session.user.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Only tutors can apply' }, { status: 403 })
  }

  const taskSnap = await col.tasks().doc(params.id).get()
  if (!taskSnap.exists) return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 })
  const task = taskSnap.data() as Record<string, unknown>
  if (task.status !== 'open') return NextResponse.json({ success: false, error: 'Task is no longer open' }, { status: 400 })

  // Check duplicate
  const dupSnap = await col.taskApplications()
    .where('taskId', '==', params.id)
    .where('tutorId', '==', session.user.id)
    .limit(1)
    .get()
  if (!dupSnap.empty) return NextResponse.json({ success: false, error: 'You already applied to this task' }, { status: 409 })

  const body = await req.json()
  const { message, proposedCoins, estimatedDuration } = body
  if (!message) return NextResponse.json({ success: false, error: 'Message is required' }, { status: 400 })

  const appData = {
    taskId:             params.id,
    tutorId:            session.user.id,
    message,
    proposedCoins:      proposedCoins || task.coinBudget,
    estimatedDuration:  estimatedDuration || null,
    status:             'pending',
    createdAt:          nowIso(),
  }

  const ref = await col.taskApplications().add(appData)
  await col.tasks().doc(params.id).update({ applicantCount: (task.applicantCount as number || 0) + 1 })

  return NextResponse.json({ success: true, data: { id: ref.id, ...appData } }, { status: 201 })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { applicationId, action } = body as { applicationId: string; action: 'accept' | 'reject' | 'withdraw' | 'complete' }

  const [taskSnap, appSnap] = await Promise.all([
    col.tasks().doc(params.id).get(),
    col.taskApplications().doc(applicationId).get(),
  ])
  if (!taskSnap.exists) return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 })
  if (!appSnap.exists) return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 })

  const task = taskSnap.data() as Record<string, unknown>
  const app  = appSnap.data() as Record<string, unknown>

  const isStudent = task.studentId === session.user.id
  const isTutor   = app.tutorId   === session.user.id

  if (action === 'accept') {
    if (!isStudent) return NextResponse.json({ success: false, error: 'Only the student can accept' }, { status: 403 })
    if (task.status !== 'open') return NextResponse.json({ success: false, error: 'Task is not open' }, { status: 400 })

    await Promise.all([
      col.taskApplications().doc(applicationId).update({ status: 'accepted' }),
      col.tasks().doc(params.id).update({
        status:               'in-progress',
        acceptedApplicationId: applicationId,
        acceptedTutorId:       app.tutorId,
        updatedAt:             nowIso(),
      }),
    ])

    // Reject other pending applications
    const others = await col.taskApplications()
      .where('taskId', '==', params.id)
      .where('status', '==', 'pending')
      .get()
    const rejectBatch = col.taskApplications().firestore.batch()
    others.docs.forEach((d) => { if (d.id !== applicationId) rejectBatch.update(d.ref, { status: 'rejected' }) })
    await rejectBatch.commit()

    return NextResponse.json({ success: true, data: { taskId: params.id, applicationId, status: 'accepted' } })
  }

  if (action === 'reject') {
    if (!isStudent) return NextResponse.json({ success: false, error: 'Only the student can reject' }, { status: 403 })
    await col.taskApplications().doc(applicationId).update({ status: 'rejected' })
    return NextResponse.json({ success: true })
  }

  if (action === 'withdraw') {
    if (!isTutor) return NextResponse.json({ success: false, error: 'Only the tutor can withdraw' }, { status: 403 })
    if (app.status !== 'pending') return NextResponse.json({ success: false, error: 'Cannot withdraw non-pending application' }, { status: 400 })
    await col.taskApplications().doc(applicationId).update({ status: 'withdrawn' })
    await col.tasks().doc(params.id).update({ applicantCount: Math.max(0, (task.applicantCount as number || 1) - 1) })
    return NextResponse.json({ success: true })
  }

  if (action === 'complete') {
    if (!isStudent) return NextResponse.json({ success: false, error: 'Only the student can mark complete' }, { status: 403 })
    if (task.status !== 'in-progress') return NextResponse.json({ success: false, error: 'Task is not in progress' }, { status: 400 })

    await col.tasks().doc(params.id).update({ status: 'completed', completedAt: nowIso(), updatedAt: nowIso() })
    await settleTask(task.studentId as string, app.tutorId as string, task.coinBudget as number, params.id)
    return NextResponse.json({ success: true, data: { taskId: params.id, status: 'completed' } })
  }

  return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
}
