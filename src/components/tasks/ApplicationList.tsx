'use client'

import { useState } from 'react'
import { Coins, Clock, CheckCircle, XCircle } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/useToast'
import { formatTimeAgo } from '@/lib/utils/formatters'

interface Application {
  _id: string
  tutorId: { _id: string; name?: string; avatar?: string } | null
  message: string
  proposedCoins: number
  estimatedDuration: number
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'
  createdAt: string
}

interface ApplicationListProps {
  taskId: string
  applications: Application[]
  taskStatus: string
  isOwner: boolean
  onUpdate: () => void
}

const STATUS_BADGE: Record<string, { label: string; variant: 'success' | 'destructive' | 'secondary' | 'outline' }> = {
  pending:   { label: 'Pending',   variant: 'outline' },
  accepted:  { label: 'Accepted',  variant: 'success' },
  rejected:  { label: 'Rejected',  variant: 'destructive' },
  withdrawn: { label: 'Withdrawn', variant: 'secondary' },
}

export default function ApplicationList({
  taskId, applications, taskStatus, isOwner, onUpdate
}: ApplicationListProps) {
  
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function act(applicationId: string, action: string) {
    setLoadingId(applicationId)
    try {
      const res = await fetch(`/api/tasks/${taskId}/applications`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, action }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error?.toString() || 'Failed')
      toast({ title: action === 'accept' ? 'Tutor accepted!' : 'Done' })
      onUpdate()
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed', variant: 'destructive' })
    } finally {
      setLoadingId(null)
    }
  }

  if (applications.length === 0) {
    return (
      <p className="text-center text-neutral-500 text-sm py-8">
        No applications yet. Check back soon!
      </p>
    )
  }

  return (
    <div className="divide-y divide-border">
      {applications.map((app) => {
        const tutor = app.tutorId
        const statusConf = STATUS_BADGE[app.status]
        const isLoading = loadingId === app._id

        return (
          <div key={app._id} className="py-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={tutor?.avatar} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {tutor?.name?.[0]?.toUpperCase() || '?'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-sm text-neutral-800">{tutor?.name || 'Tutor'}</p>
                  <p className="text-xs text-neutral-400">{formatTimeAgo(new Date(app.createdAt))}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={statusConf.variant}>{statusConf.label}</Badge>
                <div className="flex items-center gap-1 font-bold text-sm text-accent-dark">
                  <Coins className="h-4 w-4 text-yellow-500" />
                  {app.proposedCoins}
                </div>
                <div className="flex items-center gap-1 text-xs text-neutral-400">
                  <Clock className="h-3.5 w-3.5" />
                  {app.estimatedDuration}m
                </div>
              </div>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed pl-13">{app.message}</p>

            {isOwner && taskStatus === 'open' && app.status === 'pending' && (
              <div className="flex gap-2 pl-13">
                <Button
                  size="sm"
                  onClick={() => act(app._id, 'accept')}
                  loading={isLoading}
                  className="flex items-center gap-1.5"
                >
                  <CheckCircle className="h-4 w-4" />
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => act(app._id, 'reject')}
                  loading={isLoading}
                  className="flex items-center gap-1.5 text-secondary border-secondary/30 hover:bg-secondary/10"
                >
                  <XCircle className="h-4 w-4" />
                  Decline
                </Button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
