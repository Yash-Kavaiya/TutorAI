import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { getOrCreateWallet } from '@/lib/coins/wallet'
import CoinBalance from '@/components/coins/CoinBalance'
import CoinHistory from '@/components/coins/CoinHistory'
import { Coins, ArrowDownToLine } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const metadata = { title: 'Coin Wallet | TutorAI' }

export default async function TutorCoinsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const wallet = await getOrCreateWallet(session.user.id)

  const coinValue = (wallet.balance * 0.08).toFixed(2) // tutors get 80% rate

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">Coin Wallet</h1>
        <p className="text-neutral-500 text-sm mt-1">
          Coins you earn from completed tasks. Convert to real money when ready.
        </p>
      </div>

      <CoinBalance
        balance={wallet.balance}
        escrowBalance={wallet.escrowBalance}
        totalEarned={wallet.totalEarned}
        totalSpent={wallet.totalSpent}
      />

      {/* Withdrawal */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <h2 className="text-lg font-bold text-neutral-800 mb-1">Withdraw Earnings</h2>
        <p className="text-sm text-neutral-500 mb-4">
          Your {wallet.balance} coins are worth approximately{' '}
          <span className="font-bold text-green-600">${coinValue}</span>
        </p>
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="rounded-xl bg-neutral-50 p-3">
            <p className="text-neutral-500 text-xs mb-0.5">Coin rate</p>
            <p className="font-bold">1 coin = $0.08</p>
          </div>
          <div className="rounded-xl bg-neutral-50 p-3">
            <p className="text-neutral-500 text-xs mb-0.5">Min. withdrawal</p>
            <p className="font-bold">100 coins ($8.00)</p>
          </div>
        </div>
        <Button
          variant="outline"
          disabled={wallet.balance < 100}
          className="flex items-center gap-2"
        >
          <ArrowDownToLine className="h-4 w-4" />
          Request Withdrawal
        </Button>
        {wallet.balance < 100 && (
          <p className="text-xs text-neutral-400 mt-2">
            Need {100 - wallet.balance} more coins to withdraw.
          </p>
        )}
        <p className="text-xs text-neutral-400 mt-3">
          Withdrawals processed within 3–5 business days via PayPal or bank transfer.
        </p>
      </div>

      {/* History */}
      <div>
        <h2 className="text-lg font-bold text-neutral-800 mb-4">Transaction History</h2>
        <CoinHistory />
      </div>
    </div>
  )
}
