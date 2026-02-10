import { getUncachableStripeClient } from './stripeClient';

async function seedProducts() {
  const stripe = await getUncachableStripeClient();

  const plans: Array<{name: string; description: string; metadata: Record<string, string>; priceGBP: number}> = [
    {
      name: 'Starter',
      description: 'Single account monitoring with basic risk tracking',
      metadata: {
        tier: 'starter',
        accounts: '1',
        features: 'Daily drawdown alerts,Risk calculator,Basic metrics,1 platform integration',
      },
      priceGBP: 2000,
    },
    {
      name: 'Pro',
      description: 'Multi-account monitoring with AI-powered risk analysis',
      metadata: {
        tier: 'pro',
        accounts: '5',
        features: 'Everything in Starter,Up to 5 accounts,AI risk warnings,All platform integrations,Challenge tracker,Equity curve analytics',
        popular: 'true',
      },
      priceGBP: 4000,
    },
    {
      name: 'Elite',
      description: 'Unlimited accounts with full AI analytics and priority support',
      metadata: {
        tier: 'elite',
        accounts: 'unlimited',
        features: 'Everything in Pro,Unlimited accounts,Advanced AI analytics,Priority support,Custom prop firm configs,API access',
      },
      priceGBP: 6000,
    },
  ];

  for (const plan of plans) {
    const existing = await stripe.products.search({ query: `name:'${plan.name}'` });
    if (existing.data.length > 0) {
      console.log(`${plan.name} already exists, skipping`);
      continue;
    }

    const product = await stripe.products.create({
      name: plan.name,
      description: plan.description,
      metadata: plan.metadata,
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.priceGBP,
      currency: 'gbp',
      recurring: { interval: 'month' },
    });

    console.log(`Created ${plan.name}: product=${product.id}, price=${price.id}`);
  }

  console.log('Seed complete');
}

seedProducts().catch(console.error);
