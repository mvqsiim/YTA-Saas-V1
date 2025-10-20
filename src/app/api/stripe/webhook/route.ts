import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe';
import type Stripe from 'stripe';
import { prisma } from '../../../../lib/prisma';

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get('stripe-signature');
  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return new NextResponse('Webhook signature missing', { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed', err);
    return new NextResponse('Invalid signature', { status: 400 });
  }

  const data = event.data.object as Record<string, any>;

  switch (event.type) {
    case 'checkout.session.completed': {
      const customerId = data.customer as string;
      const email = data.customer_details?.email as string | undefined;
      if (customerId && email) {
        await prisma.user.upsert({
          where: { email },
          update: { stripeCustomerId: customerId },
          create: { id: data.client_reference_id ?? customerId, email, stripeCustomerId: customerId }
        });
      }
      break;
    }
    case 'invoice.paid':
    case 'customer.subscription.updated': {
      const subscription = data;
      const customerId = subscription.customer as string;
      const priceId = subscription.items?.data?.[0]?.price?.id as string | undefined;
      if (customerId && priceId) {
        const plan = priceId === process.env.STRIPE_PRO_PRICE_ID ? 'PRO' : priceId === process.env.STRIPE_STARTER_PRICE_ID ? 'STARTER' : 'FREE';
        await prisma.user.updateMany({
          where: { stripeCustomerId: customerId },
          data: { plan }
        });
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
