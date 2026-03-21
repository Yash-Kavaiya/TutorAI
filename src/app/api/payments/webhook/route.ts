import { NextRequest, NextResponse } from 'next/server'
import getStripe from '@/lib/stripe/client'
import connectDB from '@/lib/db/mongoose'
import Booking from '@/models/Booking'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  const stripe = getStripe()

  let event
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  await connectDB()

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object
      const bookingId = paymentIntent.metadata?.bookingId

      if (bookingId) {
        await Booking.findByIdAndUpdate(bookingId, {
          'payment.stripeStatus': 'succeeded',
          'payment.paidAt': new Date(),
          status: 'confirmed',
        })
      }
      break
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object
      const bookingId = paymentIntent.metadata?.bookingId
      if (bookingId) {
        await Booking.findByIdAndUpdate(bookingId, {
          'payment.stripeStatus': 'failed',
        })
      }
      break
    }

    case 'charge.refunded': {
      // Handle refunds
      break
    }
  }

  return NextResponse.json({ received: true })
}
