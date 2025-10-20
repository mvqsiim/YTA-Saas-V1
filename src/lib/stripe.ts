import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
  apiVersion: '2023-10-16'
});

export const pricingTiers = {
  FREE: { quota: 3, priceId: null },
  STARTER: { quota: 40, priceId: process.env.STRIPE_STARTER_PRICE_ID ?? '' },
  PRO: { quota: 180, priceId: process.env.STRIPE_PRO_PRICE_ID ?? '' }
};
