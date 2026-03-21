'use client'

import { useState, useEffect, useCallback } from 'react'
import { Coins, ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatTimeAgo } from '@/lib/utils/formatters'

type CoinTxType =
  | 'welcome_bonus' | 'purchase' | 'task_escrow' | 'task_refund'
  | 'task_earn' | 'task_payment' | 'application_fee' | 'withdrawal' | 'adjustment'

interface Transaction {
  _id: string
  type: CoinTxType
  amount: number
  balanceAfter: number
  description: string
  referenceType?: string
  createdAt: string
}

const TX_CONFIG: Record<CoinTxType, { label: string; color: string; sign: '+' | '-' }> = {
  welcome_bonus:   { label: 'Welcome Bonus',   color: 'bg-green-50 text-green-700',     sign: '+' },
  purchase:        { label: 'Purchase',         color: 'bg-primary/10 text-primary',      sign: '+' },
  task_escrow:     { label: 'Escrow Hold',      color: 'bg-orange-50 text-orange-700',   sign: '-' },
  task_refund:     { label: 'Escrow Refund',    color: 'bg-green-50 text-green-700',     sign: '+' },
  task_earn:       { label: 'Task Earned',      color: 'bg-green-50 text-green-700',     sign: '+' },
  task_payment:    { label: 'Task Payment',     color: 'bg-red-50 text-red-700',         sign: '-' },
  application_fee: { label: 'Application Fee',  color: 'bg-neutral-100 text-neutral-600', sign: '-' },
  withdrawal:      { label: 'Withdrawal',       color: 'bg-secondary/10 text-secondary', sign: '-' },
  adjustment:      { label: 'Adjustment',       color: 'bg-neutral-100 text-neutral-600', sign: '+' },
}

const TYPE_FILTERS = [
  { value: '', label: 'All' },
  { value: 'purchase', label: 'Purchases' },
  { value: 'task_earn', label: 'Earned' },
  { value: 'task_escrow', label: 'Escrow' },
  { value: 'task_refund', label: 'Refunds' },
  { value: 'task_payment', label: 'Payments' },
  { value: 'welcome_bonus', label: 'Bonus' },
]

export default function CoinHistory() {
  const [txs, setTxs] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [typeFilter, setTypeFilter] = useState('')
  const limit = 15

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) })
      if (typeFilter) params.set('type', typeFilter)
      const res = await fetch(`/api/coins/history?${params}`)
      const data = await res.json()
      if (data.success) {
        setTxs(data.data)
        setTotal(data.pagination.total)
      }
    } finally {
      setLoading(false)
    }
  }, [page, typeFilter])

  useEffect(() => { fetchHistory() }, [fetchHistory])

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex gap-2 flex-wrap">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => { setTypeFilter(f.value); setPage(1) }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              typeFilter === f.value
                ? 'bg-primary text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-neutral-100 animate-pulse" />
          ))}
        </div>
      ) : txs.length === 0 ? (
        <p className="text-center text-neutral-500 text-sm py-12">No transactions yet.</p>
      ) : (
        <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
          {txs.map((tx) => {
            const conf = TX_CONFIG[tx.type] || TX_CONFIG.adjustment
            const isCredit = tx.amount > 0
            return (
              <div key={tx._id} className="flex items-center justify-between px-4 py-3 bg-white hover:bg-neutral-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isCredit ? 'bg-green-50' : 'bg-red-50'}`}>
                    <Coins className={`h-4 w-4 ${isCredit ? 'text-green-600' : 'text-red-500'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-neutral-800">{tx.description}</span>
                      <Badge className={`text-xs ${conf.color} border-0`}>{conf.label}</Badge>
                    </div>
                    <p className="text-xs text-neutral-400">{formatTimeAgo(new Date(tx.createdAt))}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`font-bold text-sm ${isCredit ? 'text-green-600' : 'text-red-500'}`}>
                    {isCredit ? '+' : ''}{tx.amount}
                  </div>
                  <div className="text-xs text-neutral-400">bal: {tx.balanceAfter}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-neutral-500">{total} transactions total</p>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-border hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium">{page} / {totalPages}</span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-border hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
