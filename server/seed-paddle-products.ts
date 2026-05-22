import { getPaddleClient } from "./paddleClient";

async function seedPaddleProducts() {
  const paddle = getPaddleClient();
  if (!paddle) {
    console.error("Paddle not configured. Set PADDLE_API_KEY environment variable.");
    process.exit(1);
  }

  const plans = [
    {
      name: "PropWatch Starter",
      description: "Single account monitoring with basic risk tracking",
      taxCategory: "standard",
      customData: {
        tier: "starter",
        accounts: "1",
      },
      priceAmount: "2000",
      priceCurrency: "GBP",
    },
    {
      name: "PropWatch Pro",
      description: "Multi-account monitoring with AI-powered risk analysis",
      taxCategory: "standard",
      customData: {
        tier: "pro",
        accounts: "5",
        popular: "true",
      },
      priceAmount: "4000",
      priceCurrency: "GBP",
    },
    {
      name: "PropWatch Elite",
      description: "Unlimited accounts with full AI analytics and priority support",
      taxCategory: "standard",
      customData: {
        tier: "elite",
        accounts: "unlimited",
      },
      priceAmount: "6000",
      priceCurrency: "GBP",
    },
  ];

  for (const plan of plans) {
    try {
      let existing: any = null;
      for await (const p of paddle.products.list({ status: ["active"] })) {
        if ((p as any).name === plan.name) { existing = p; break; }
      }

      if (existing) {
        console.log(`${plan.name} already exists: ${existing.id}`);
        continue;
      }

      const product = await paddle.products.create({
        name: plan.name,
        description: plan.description,
        taxCategory: plan.taxCategory as any,
        customData: plan.customData,
      });

      const price = await paddle.prices.create({
        productId: product.id,
        description: `${plan.name} Monthly`,
        unitPrice: {
          amount: plan.priceAmount,
          currencyCode: plan.priceCurrency as any,
        },
        billingCycle: {
          interval: "month" as any,
          frequency: 1,
        },
      });

      console.log(`Created ${plan.name}: product=${product.id}, price=${price.id}`);
    } catch (error) {
      console.error(`Error creating ${plan.name}:`, error);
    }
  }

  console.log("Paddle seed complete");
}

seedPaddleProducts();
