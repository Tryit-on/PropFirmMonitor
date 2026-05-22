import Stripe from 'stripe';

const API_VERSION = '2025-11-17.clover' as any;

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET is not set');

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not set');

    const stripe = new Stripe(secretKey, { apiVersion: API_VERSION });
    const event = stripe.webhooks.constructEvent(payload, signature, secret);

    switch (event.type) {
      case 'customer.subscription.created':
        console.log('Stripe subscription created:', (event.data.object as any).id);
        break;
      case 'customer.subscription.updated':
        console.log('Stripe subscription updated:', (event.data.object as any).id);
        break;
      case 'customer.subscription.deleted':
        console.log('Stripe subscription cancelled:', (event.data.object as any).id);
        break;
      case 'checkout.session.completed':
        console.log('Stripe checkout completed:', (event.data.object as any).id);
        break;
      case 'invoice.payment_succeeded':
        console.log('Stripe payment succeeded:', (event.data.object as any).id);
        break;
      case 'invoice.payment_failed':
        console.log('Stripe payment failed:', (event.data.object as any).id);
        break;
      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }
  }
}
