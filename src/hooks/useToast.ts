'use client'

import { useState } from 'react'

interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
  action?: React.ReactNode
}

let toastListeners: ((toasts: Toast[]) => void)[] = []
let currentToasts: Toast[] = []

function updateToasts(toasts: Toast[]) {
  currentToasts = toasts
  toastListeners.forEach((listener) => listener(toasts))
}

export function toast({
  title,
  description,
  variant = 'default',
  duration = 5000,
}: {
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
  duration?: number
}) {
  const id = Math.random().toString(36).substr(2, 9)
  const newToast: Toast = { id, title, description, variant }
  updateToasts([...currentToasts, newToast])
  setTimeout(() => {
    updateToasts(currentToasts.filter((t) => t.id !== id))
  }, duration)
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>(currentToasts)

  useState(() => {
    toastListeners.push(setToasts)
    return () => {
      toastListeners = toastListeners.filter((l) => l !== setToasts)
    }
  })

  return { toasts }
}
