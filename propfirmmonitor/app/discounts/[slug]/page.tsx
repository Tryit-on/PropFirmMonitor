import { notFound } from "next/navigation";
import { getDiscountCodesByFirmSlug, getFirmBySlug } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { format, isPast } from "date-fns";
import Link from "next/link";
import { CopyButton } from "../copy-button";
import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const firm = await getFirmBySlug(slug);
  if (!firm) return {};
  return {
    title: `${firm.name} Discount Code 2026 — Verified Promo Codes`,
    alternates: { canonical: `/discounts/${firm.slug}` },
    description: `${firm.name} discount codes and promo codes. Save on your challenge fee with verified codes updated regularly.`,
  };
}

export default async function FirmDiscountsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [firm, codes] = await Promise.all([
    getFirmBySlug(slug),
    getDiscountCodesByFirmSlug(slug),
  ]);

  if (!firm) notFound();

  const active = codes.filter(
    (c) => c.isVerified && (!c.expiresAt || !isPast(new Date(c.expiresAt)))
  );
  const history = codes.filter(
    (c) => !active.includes(c)
  );

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <Link href="/discounts" className="text-sm text-muted-foreground hover:text-foreground">
          ← All discount codes
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-2">
        {firm.name} Discount Codes 2026
      </h1>
      <p className="text-muted-foreground mb-8">
        Verified promo codes for {firm.name} challenge fees. Updated regularly.
      </p>

      {active.length > 0 ? (
        <div className="space-y-3 mb-10">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            Active Codes
          </h2>
          {active.map((code) => (
            <Card key={code.id}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    {code.discountPct ? `${code.discountPct}% off` : ""}
                    {code.discountFlatUsd ? `$${code.discountFlatUsd} off` : ""}
                  </Badge>
                  <Badge variant="outline" className="text-xs">Verified</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-muted px-3 py-2 rounded font-mono font-bold text-lg">
                    {code.code}
                  </code>
                  <CopyButton code={code.code} firmSlug={firm.slug} codeId={code.id} />
                </div>
                {code.expiresAt && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Expires {format(new Date(code.expiresAt), "MMMM d, yyyy")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center text-muted-foreground border border-dashed rounded-lg mb-10">
          No active codes right now. Check back or submit one.
        </div>
      )}

      {/* FAQ Schema */}
      <div className="space-y-4 mb-10">
        <h2 className="text-lg font-semibold">Frequently Asked Questions</h2>
        <div className="space-y-3">
          <details className="group border-b border-border/40 pb-3">
            <summary className="text-sm font-medium cursor-pointer flex justify-between">
              Does {firm.name} offer discount codes?
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">↓</span>
            </summary>
            <p className="text-sm text-muted-foreground mt-2">
              Yes, {firm.name} periodically offers discount codes and promo codes that reduce the cost of their evaluation challenges.
              We list all verified codes above as soon as they become available.
            </p>
          </details>
          <details className="group border-b border-border/40 pb-3">
            <summary className="text-sm font-medium cursor-pointer flex justify-between">
              How do I use a {firm.name} discount code?
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">↓</span>
            </summary>
            <p className="text-sm text-muted-foreground mt-2">
              Copy the code above, click the &quot;Copy &amp; Visit&quot; button which will open {firm.name}&apos;s website, then paste the code at checkout.
              The discount will be applied to your challenge fee automatically.
            </p>
          </details>
          <details className="group border-b border-border/40 pb-3">
            <summary className="text-sm font-medium cursor-pointer flex justify-between">
              How often are {firm.name} codes updated?
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">↓</span>
            </summary>
            <p className="text-sm text-muted-foreground mt-2">
              We update codes as soon as they are verified. Our community also submits new codes regularly.
              If you have a code that isn&apos;t listed, use the submission form on the main discounts page.
            </p>
          </details>
        </div>
      </div>

      {history.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3 text-muted-foreground">Code History</h2>
          <div className="space-y-2">
            {history.slice(0, 10).map((code) => (
              <div key={code.id} className="flex items-center justify-between py-2 border-b border-border/30 text-sm opacity-60">
                <code className="font-mono line-through text-muted-foreground">{code.code}</code>
                <span className="text-xs text-muted-foreground">
                  {code.expiresAt
                    ? `Expired ${format(new Date(code.expiresAt), "MMM d, yyyy")}`
                    : !code.isVerified
                    ? "Not verified"
                    : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 text-center">
        <ButtonLink href={`/go/${firm.slug}?source=discount-page`} target="_blank">
          Visit {firm.name} →
        </ButtonLink>
      </div>
    </div>
  );
}
