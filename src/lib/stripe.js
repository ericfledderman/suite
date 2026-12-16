import { loadStripe } from '@stripe/stripe-js'

let stripePromise

export function getStripe() {
  const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY

  if (!key) {
    throw new Error('Stripe is not configured. Set VITE_STRIPE_PUBLISHABLE_KEY.')
  }

  stripePromise ??= loadStripe(key)
  return stripePromise
}
