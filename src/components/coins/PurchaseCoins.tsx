'use client'

import { useState } from 'react'
import { Coins, Zap, Star, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/useToast'

const PACKAGES = [
  {
    id: 'starter',
    coins: 100,
    price: '$4.99',
    label: 'Starter',
    icon: Coins,
    desc: 'Perfect to get started',
    color: 'border-border',
    badge: '',
  },
  {
    id: 'basic',
    coins: 250,
    price: '$9.99',
    label: 'Basic',
    icon: Zap,
    desc: 'Most popular choice',
    color: 'border-primary',
    badge: 'Popular',
  },
  {
    id: 'pro',
    coins: 600,
    price: '$19.99',
    label: 'Pro',
    icon: Star,
    desc: 'Great for active students',
    color: 'border-secondary',
    badge: 'Best Value',
  },
  {
    id: 'elite',
    coins: 1500,
    price: '$39.99',
    label: 'Elite',
    icon: Crown,
    desc: 'Power users & institutions',
    color: 'border-accent-dark',
    badge: '',
  },
] as const

interface PurchaseCoinsProps {
  onPurchased: () => void
}

export default function PurchaseCoins({ onPurchased }: PurchaseCoinsProps) {
  
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function purchase(packageId: string) {
    setLoadingId(packageId)
    try {
      const res = await fetch('/api/coins/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error?.toString() || 'Failed')
      toast({
        title: `🎉 ${data.data.coinsAdded} coins added!`,
        description: `New balance: ${data.data.balance} coins`,
      })
      onPurchased()
    } catch (err) {
      toast({ title: 'Purchase failed', description: err instanceof Error ? err.message : 'Try again', variant: 'destructive' })
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {PACKAGES.map((pkg) => {
        const Icon = pkg.icon
        const isLoading = loadingId === pkg.id
        return (
          <div
            key={pkg.id}
            className={`relative rounded-2xl border-2 p-5 flex flex-col gap-3 transition-shadow hover:shadow-md ${pkg.color}`}
          >
            {pkg.badge && (
              <span className="absolute -top-2.5 left-4 bg-primary text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                {pkg.badge}
              </span>
            )}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-neutral-800">{pkg.label}</p>
                <p className="text-xs text-neutral-500">{pkg.desc}</p>
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <Coins className="h-5 w-5 text-yellow-500" />
              <span className="text-3xl font-extrabold text-neutral-800">{pkg.coins.toLocaleString()}</span>
              <span className="text-neutral-500 text-sm">coins</span>
            </div>
            <Button
              onClick={() => purchase(pkg.id)}
              loading={isLoading}
              variant={pkg.badge === 'Popular' ? 'default' : 'outline'}
              className="w-full"
            >
              Buy for {pkg.price}
            </Button>
          </div>
        )
      })}
      <p className="col-span-full text-center text-xs text-neutral-400">
        Demo mode — no real payment is charged. In production, Stripe integration will handle billing.
      </p>
    </div>
  )
}
