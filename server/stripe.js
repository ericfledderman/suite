import Stripe from 'stripe'

let stripe

export function getStripeServer() {
  if (typeof window !== 'undefined') {
    throw new Error('The Stripe server client must only be used in a server runtime.')
  }

  if (stripe) return stripe

  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    throw new Error('Stripe is not configured. Set the server-only STRIPE_SECRET_KEY.')
  }

  stripe = new Stripe(key)
  return stripe
}
