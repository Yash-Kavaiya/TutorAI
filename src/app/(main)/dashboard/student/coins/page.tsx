import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { getOrCreateWallet } from '@/lib/coins/wallet'
import CoinBalance from '@/components/coins/CoinBalance'
import CoinHistory from '@/components/coins/CoinHistory'
import PurchaseCoins from '@/components/coins/PurchaseCoins'

export const metadata = { title: 'Coin Wallet | TutorAI' }

export default async function StudentCoinsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const wallet = await getOrCreateWallet(session.user.id)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800">Coin Wallet</h1>
        <p className="text-neutral-500 text-sm mt-1">
          Manage your coins — purchase more or view your full transaction history.
        </p>
      </div>

      <CoinBalance
        balance={wallet.balance}
        escrowBalance={wallet.escrowBalance}
        totalEarned={wallet.totalEarned}
        totalSpent={wallet.totalSpent}
      />

      {/* Purchase */}
      <div>
        <h2 className="text-lg font-bold text-neutral-800 mb-4">Buy Coins</h2>
        <PurchaseCoins onPurchased={() => {}} />
      </div>

      {/* History */}
      <div>
        <h2 className="text-lg font-bold text-neutral-800 mb-4">Transaction History</h2>
        <CoinHistory />
      </div>
    </div>
  )
}
