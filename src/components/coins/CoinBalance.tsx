'use client'

import { Coins, TrendingUp, TrendingDown, Lock } from 'lucide-react'

interface CoinBalanceProps {
  balance: number
  escrowBalance: number
  totalEarned: number
  totalSpent: number
}

export default function CoinBalance({ balance, escrowBalance, totalEarned, totalSpent }: CoinBalanceProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white p-6 shadow-lg">
      <div className="flex items-center gap-2 mb-1 opacity-80 text-sm font-medium">
        <Coins className="h-4 w-4 text-yellow-300" />
        Available Balance
      </div>
      <div className="text-5xl font-bold tracking-tight mb-1">{balance.toLocaleString()}</div>
      <div className="text-sm opacity-70 mb-6">coins</div>

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
        <div>
          <div className="flex items-center gap-1 text-xs opacity-70 mb-0.5">
            <Lock className="h-3 w-3 text-yellow-300" />
            In Escrow
          </div>
          <div className="font-bold text-lg">{escrowBalance}</div>
        </div>
        <div>
          <div className="flex items-center gap-1 text-xs opacity-70 mb-0.5">
            <TrendingUp className="h-3 w-3 text-green-300" />
            Total Earned
          </div>
          <div className="font-bold text-lg">{totalEarned.toLocaleString()}</div>
        </div>
        <div>
          <div className="flex items-center gap-1 text-xs opacity-70 mb-0.5">
            <TrendingDown className="h-3 w-3 text-red-300" />
            Total Spent
          </div>
          <div className="font-bold text-lg">{totalSpent.toLocaleString()}</div>
        </div>
      </div>
    </div>
  )
}
