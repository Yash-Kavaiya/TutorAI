import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { creditCoins, getOrCreateWallet } from '@/lib/coins/wallet'

const COIN_PACKAGES = {
  starter: { coins: 100, price: 499, label: '100 Coins' },   // $4.99
  basic:   { coins: 250, price: 999, label: '250 Coins' },   // $9.99
  pro:     { coins: 600, price: 1999, label: '600 Coins' },  // $19.99
  elite:   { coins: 1500, price: 3999, label: '1500 Coins' }, // $39.99
}

export async function GET() {
  return NextResponse.json({ success: true, data: COIN_PACKAGES })
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { packageId } = body as { packageId: keyof typeof COIN_PACKAGES }
  const pkg = COIN_PACKAGES[packageId]
  if (!pkg) return NextResponse.json({ success: false, error: 'Invalid package' }, { status: 400 })

  // In production, verify Stripe payment here before crediting coins.
  // For now, credit immediately (test/demo mode).
  await getOrCreateWallet(session.user.id)
  const newBalance = await creditCoins(
    session.user.id,
    pkg.coins,
    'purchase',
    `Purchased ${pkg.label} — $${(pkg.price / 100).toFixed(2)}`
  )

  return NextResponse.json({
    success: true,
    data: { coinsAdded: pkg.coins, balance: newBalance },
  })
}
