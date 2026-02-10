import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useSearch } from "wouter";

interface StripePrice {
  id: string;
  unitAmount: number;
  currency: string;
  recurring: { interval: string } | null;
}

interface StripeProduct {
  id: string;
  name: string;
  description: string;
  metadata: Record<string, string>;
  prices: StripePrice[];
}

export default function Pricing() {
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const status = params.get("status");

  const { data, isLoading } = useQuery<{ products: StripeProduct[] }>({
    queryKey: ["/api/stripe/products"],
  });

  const checkoutMutation = useMutation({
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
      toast({
        title: "Error",
        description: "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const products = data?.products || [];

  const sortedProducts = [...products].sort((a, b) => {
    const tierOrder: Record<string, number> = { starter: 0, pro: 1, elite: 2 };
    const aTier = a.metadata?.tier || "";
    const bTier = b.metadata?.tier || "";
    return (tierOrder[aTier] ?? 99) - (tierOrder[bTier] ?? 99);
  });

  const formatPrice = (amount: number, currency: string) => {
    const symbol = currency === "gbp" ? "\u00A3" : currency === "usd" ? "$" : currency.toUpperCase() + " ";
    return `${symbol}${(amount / 100).toFixed(0)}`;
  };

  const getFeatures = (metadata: Record<string, string>) => {
    return (metadata?.features || "").split(",").filter(Boolean);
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
            <h2 className="text-xl font-semibold">Subscription Active</h2>
            <p className="text-sm text-muted-foreground">
              Your subscription is now active. You have full access to all features in your plan.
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
        <h1 className="text-2xl font-semibold">Subscription Plans</h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Choose the plan that fits your trading needs. All plans include a risk dashboard, drawdown tracking, and lot size calculator.
        </p>
      </div>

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
            const accountLimit = product.metadata?.accounts || "1";
            const features = getFeatures(product.metadata);

            return (
              <Card
                key={product.id}
                className={`relative flex flex-col ${isPopular ? "border-primary border-2" : ""}`}
                data-testid={`card-plan-${product.metadata?.tier || product.id}`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" data-testid="badge-popular">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <CardDescription className="text-xs">{product.description}</CardDescription>
                  {price && (
                    <div className="pt-3">
                      <span className="text-3xl font-bold tabular-nums">
                        {formatPrice(price.unitAmount, price.currency)}
                      </span>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {accountLimit === "unlimited" ? "Unlimited accounts" : `Up to ${accountLimit} account${accountLimit === "1" ? "" : "s"}`}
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
                    disabled={!price || checkoutMutation.isPending}
                    onClick={() => price && checkoutMutation.mutate(price.id)}
                    data-testid={`button-subscribe-${product.metadata?.tier || product.id}`}
                  >
                    {checkoutMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Subscribe
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
