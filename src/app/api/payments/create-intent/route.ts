import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import getStripe from '@/lib/stripe/client'
import connectDB from '@/lib/db/mongoose'
import Booking from '@/models/Booking'
import { z } from 'zod'
import mongoose from 'mongoose'

const schema = z.object({
  bookingId: z.string().min(1),
})

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 })
    }

    if (!mongoose.isValidObjectId(parsed.data.bookingId)) {
      return NextResponse.json({ success: false, error: 'Invalid booking ID' }, { status: 400 })
    }

    await connectDB()
    const booking = await Booking.findById(parsed.data.bookingId)
    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }

    if (booking.studentId.toString() !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const stripe = getStripe()

    if (booking.payment?.stripePaymentIntentId) {
      const existing = await stripe.paymentIntents.retrieve(booking.payment.stripePaymentIntentId)
      return NextResponse.json({ success: true, clientSecret: existing.client_secret })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: booking.payment.amount,
      currency: booking.payment.currency || 'usd',
      metadata: {
        bookingId: booking._id.toString(),
        studentId: session.user.id,
      },
      automatic_payment_methods: { enabled: true },
    })

    await Booking.findByIdAndUpdate(booking._id, {
      'payment.stripePaymentIntentId': paymentIntent.id,
      'payment.stripeStatus': paymentIntent.status,
    })

    return NextResponse.json({ success: true, clientSecret: paymentIntent.client_secret })
  } catch (err) {
    console.error('Stripe error:', err)
    return NextResponse.json({ success: false, error: 'Payment processing error' }, { status: 500 })
  }
}
