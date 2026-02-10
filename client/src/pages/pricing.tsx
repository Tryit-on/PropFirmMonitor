import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2, Globe, CreditCard } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useSearch } from "wouter";

interface PlanPrice {
  id: string;
  unitAmount: number;
  currency: string;
  recurring: { interval: string } | null;
}

interface PlanProduct {
  id: string;
  name: string;
  description: string;
  metadata: Record<string, string>;
  prices: PlanPrice[];
}

type PaymentProvider = "stripe" | "paddle";

const FALLBACK_PLANS: PlanProduct[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Single account monitoring with basic risk tracking",
    metadata: {
      tier: "starter",
      accounts: "1",
      features: "Daily drawdown alerts,Risk calculator,Basic metrics,1 platform integration",
    },
    prices: [{ id: "starter-price", unitAmount: 2000, currency: "gbp", recurring: { interval: "month" } }],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Multi-account monitoring with AI-powered risk analysis",
    metadata: {
      tier: "pro",
      accounts: "5",
      features: "Everything in Starter,Up to 5 accounts,AI risk warnings,All platform integrations,Challenge tracker,Equity curve analytics",
      popular: "true",
    },
    prices: [{ id: "pro-price", unitAmount: 4000, currency: "gbp", recurring: { interval: "month" } }],
  },
  {
    id: "elite",
    name: "Elite",
    description: "Unlimited accounts with full AI analytics and priority support",
    metadata: {
      tier: "elite",
      accounts: "unlimited",
      features: "Everything in Pro,Unlimited accounts,Advanced AI analytics,Priority support,Custom prop firm configs,API access",
    },
    prices: [{ id: "elite-price", unitAmount: 6000, currency: "gbp", recurring: { interval: "month" } }],
  },
];

export default function Pricing() {
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const status = params.get("status");
  const [provider, setProvider] = useState<PaymentProvider>("stripe");

  const paddleStatus = useQuery<{ configured: boolean; clientToken: string | null; environment: string }>({
    queryKey: ["/api/paddle/status"],
  });

  useEffect(() => {
    if (provider !== "paddle" || !paddleStatus.data?.configured || !paddleStatus.data?.clientToken) return;

    const initializePaddle = () => {
      const clientToken = paddleStatus.data?.clientToken;
      if (!clientToken || !(window as any).Paddle) return;
      if (paddleStatus.data?.environment !== "production") {
        (window as any).Paddle.Environment.set("sandbox");
      }
      (window as any).Paddle.Initialize({ token: clientToken });
    };

    if ((window as any).Paddle) {
      initializePaddle();
      return;
    }

    const script = document.createElement("script");
    script.src = paddleStatus.data.environment === "production"
      ? "https://cdn.paddle.com/paddle/v2/paddle.js"
      : "https://sandbox-cdn.paddle.com/paddle/v2/paddle.js";
    script.async = true;
    script.onload = initializePaddle;
    document.head.appendChild(script);
  }, [provider, paddleStatus.data]);

  const stripeProducts = useQuery<{ products: PlanProduct[] }>({
    queryKey: ["/api/stripe/products"],
    enabled: provider === "stripe",
  });

  const paddleProducts = useQuery<{ products: PlanProduct[]; configured: boolean }>({
    queryKey: ["/api/paddle/products"],
    enabled: provider === "paddle",
  });

  const stripeCheckout = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/stripe/checkout", { priceId });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start checkout. Please try again.", variant: "destructive" });
    },
  });

  const paddleCheckout = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/paddle/checkout", { priceId });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.transactionId && (window as any).Paddle) {
        (window as any).Paddle.Checkout.open({
          transactionId: data.transactionId,
        });
      } else if (data.transactionId) {
        toast({ title: "Paddle checkout initiated", description: "Transaction created. Please complete payment." });
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start checkout. Please try again.", variant: "destructive" });
    },
  });

  const isPaddleAvailable = paddleStatus.data?.configured === true;
  const isLoading = provider === "stripe" ? stripeProducts.isLoading : paddleProducts.isLoading;
  const checkoutPending = provider === "stripe" ? stripeCheckout.isPending : paddleCheckout.isPending;

  const rawProducts = provider === "stripe"
    ? (stripeProducts.data?.products || [])
    : (paddleProducts.data?.products || []);

  const products: PlanProduct[] = rawProducts.length > 0 ? rawProducts : (provider === "paddle" && !isPaddleAvailable ? FALLBACK_PLANS : []);

  const sortedProducts = [...products].sort((a, b) => {
    const tierOrder: Record<string, number> = { starter: 0, pro: 1, elite: 2 };
    const aTier = a.metadata?.tier || a.name?.toLowerCase() || "";
    const bTier = b.metadata?.tier || b.name?.toLowerCase() || "";
    const aKey = aTier.replace("propwatch ", "");
    const bKey = bTier.replace("propwatch ", "");
    return (tierOrder[aKey] ?? 99) - (tierOrder[bKey] ?? 99);
  });

  const formatPrice = (amount: number, currency: string) => {
    const symbol = currency === "gbp" ? "\u00A3" : currency === "usd" ? "$" : currency === "eur" ? "\u20AC" : currency.toUpperCase() + " ";
    return `${symbol}${(amount / 100).toFixed(0)}`;
  };

  const getFeatures = (metadata: Record<string, string>) => {
    return (metadata?.features || "").split(",").filter(Boolean);
  };

  const getTierName = (product: PlanProduct) => {
    return product.name.replace("PropWatch ", "");
  };

  const getTierKey = (product: PlanProduct) => {
    const tier = product.metadata?.tier || product.name.toLowerCase().replace("propwatch ", "");
    return tier;
  };

  const handleSubscribe = (priceId: string) => {
    if (provider === "stripe") {
      stripeCheckout.mutate(priceId);
    } else {
      paddleCheckout.mutate(priceId);
    }
  };

  if (status === "success") {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center">
                <Check className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h2 className="text-xl font-semibold">Free Trial Started</h2>
            <p className="text-sm text-muted-foreground">
              Your 30-day free trial is now active. You have full access to all features in your plan. You won't be charged until the trial ends.
            </p>
            <Button onClick={() => window.location.href = "/"} data-testid="button-go-dashboard">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-semibold" data-testid="text-pricing-title">Subscription Plans</h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Choose the plan that fits your trading needs. All plans include a risk dashboard, drawdown tracking, and lot size calculator.
        </p>
        <Badge variant="default" className="no-default-hover-elevate no-default-active-elevate" data-testid="badge-free-trial">
          First month free on all plans
        </Badge>
      </div>

      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-md border p-1 bg-muted/30" data-testid="provider-toggle">
          <Button
            variant={provider === "stripe" ? "default" : "ghost"}
            size="sm"
            onClick={() => setProvider("stripe")}
            data-testid="button-provider-stripe"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Stripe
          </Button>
          <Button
            variant={provider === "paddle" ? "default" : "ghost"}
            size="sm"
            onClick={() => setProvider("paddle")}
            data-testid="button-provider-paddle"
          >
            <Globe className="h-4 w-4 mr-2" />
            Paddle
          </Button>
        </div>
      </div>

      {provider === "paddle" && (
        <div className="text-center">
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Paddle supports 200+ countries with local payment methods and automatic tax handling.
            {!isPaddleAvailable && " Paddle integration is being set up. Plans shown are for preview."}
          </p>
        </div>
      )}

      {provider === "stripe" && (
        <div className="text-center">
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Stripe is available in 46+ countries. If Stripe isn't available in your region, switch to Paddle for wider coverage.
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Subscription plans are being set up. Please check back shortly.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {sortedProducts.map((product) => {
            const price = product.prices[0];
            const isPopular = product.metadata?.popular === "true";
            const tierKey = getTierKey(product);
            const tierName = getTierName(product);
            const accountLimit = product.metadata?.accounts || "1";
            const features = getFeatures(product.metadata);

            return (
              <Card
                key={product.id}
                className={`relative flex flex-col ${isPopular ? "border-primary border-2" : ""}`}
                data-testid={`card-plan-${tierKey}`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" data-testid="badge-popular">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-lg">{tierName}</CardTitle>
                  <CardDescription className="text-xs">{product.description}</CardDescription>
                  {price && (
                    <div className="pt-3">
                      <span className="text-3xl font-bold tabular-nums" data-testid={`text-price-${tierKey}`}>
                        {formatPrice(price.unitAmount, price.currency)}
                      </span>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {accountLimit === "unlimited" ? "Unlimited accounts" : `Up to ${accountLimit} account${accountLimit === "1" ? "" : "s"}`}
                  </p>
                  <p className="text-xs font-medium text-green-600 dark:text-green-400 mt-1" data-testid={`text-trial-${tierKey}`}>
                    30 days free, then {price ? formatPrice(price.unitAmount, price.currency) : ""}/mo
                  </p>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  <ul className="space-y-2">
                    {features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={isPopular ? "default" : "outline"}
                    disabled={!price || checkoutPending || (provider === "paddle" && !isPaddleAvailable)}
                    onClick={() => price && handleSubscribe(price.id)}
                    data-testid={`button-subscribe-${tierKey}`}
                  >
                    {checkoutPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {provider === "paddle" && !isPaddleAvailable ? "Coming Soon" : "Start Free Trial"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="text-center space-y-2 pt-4">
        <p className="text-xs text-muted-foreground">
          Secure payments processed by {provider === "stripe" ? "Stripe" : "Paddle"}. 30-day free trial on all plans. Cancel anytime before your trial ends and you won't be charged.
        </p>
        {provider === "paddle" && (
          <p className="text-xs text-muted-foreground">
            Paddle acts as the Merchant of Record, handling VAT/sales tax automatically in your region.
          </p>
        )}
      </div>
    </div>
  );
}
