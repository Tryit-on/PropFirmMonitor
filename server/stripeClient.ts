import Stripe from 'stripe';

const API_VERSION = '2025-11-17.clover' as any;

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`${name} environment variable is not set`);
  return val;
}

export async function getUncachableStripeClient(): Promise<Stripe> {
  return new Stripe(requireEnv('STRIPE_SECRET_KEY'), { apiVersion: API_VERSION });
}

export async function getStripePublishableKey(): Promise<string> {
  return requireEnv('STRIPE_PUBLISHABLE_KEY');
}
