import { loadStripe } from '@stripe/stripe-js';
import { stripePublicKey } from '../config/env.js';

let stripePromise = null;

export function getStripePromise() {
  if (!stripePublicKey) {
    return null;
  }
  if (!stripePromise) {
    stripePromise = loadStripe(stripePublicKey);
  }
  return stripePromise;
}
