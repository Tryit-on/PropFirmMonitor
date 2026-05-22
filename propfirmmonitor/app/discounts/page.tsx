import { getActiveDiscountCodes } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { format, isPast } from "date-fns";
import Link from "next/link";
import { CopyButton } from "./copy-button";
import { SubmitCodeForm } from "./submit-code-form";
import { getAllFirms } from "@/lib/db/queries";
import type { Metadata } from "next";
import { CheckCircle2, Tag } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prop Firm Discount Codes 2026 — Verified Promo Codes",
  description:
    "Save 10–30% on prop firm challenge fees with verified discount codes. Updated regularly for FTMO, Apex, TopStep, FundedNext, and 20+ more firms.",
};

export default async function DiscountsPage() {
  const [codes, firms] = await Promise.all([
    getActiveDiscountCodes(),
    getAllFirms(),
  ]);

  const activeCodes = codes.filter(
    (c) => !c.expiresAt || !isPast(new Date(c.expiresAt))
  );
  const expiredCodes = codes.filter(
    (c) => c.expiresAt && isPast(new Date(c.expiresAt))
  );

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Prop Firm Discount Codes</h1>
        <p className="text-muted-foreground max-w-2xl">
          Verified promo codes for challenge fees. Copy the code and visit the firm — the discount applies at checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Active codes */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              Active Codes ({activeCodes.length})
            </h2>
            {activeCodes.length === 0 ? (
              <p className="text-muted-foreground text-sm py-8 text-center">
                No active codes right now — check back soon or submit one below.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeCodes.map((code) => (
                  <Card key={code.id} className="border-border/50">
                    <CardContent className="pt-5">
                      <div className="flex items-start justify-between mb-3">
                        <Link
                          href={`/firms/${code.firm?.slug}`}
                          className="font-semibold hover:underline"
                        >
                          {code.firm?.name}
                        </Link>
                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 shrink-0">
                          {code.discountPct ? `${code.discountPct}% off` : ""}
                          {code.discountFlatUsd ? `$${code.discountFlatUsd} off` : ""}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <code className="flex-1 bg-muted px-3 py-1.5 rounded text-sm font-mono font-bold">
                          {code.code}
                        </code>
                        <CopyButton
                          code={code.code}
                          firmSlug={code.firm?.slug ?? ""}
                          codeId={code.id}
                        />
                      </div>
                      {code.expiresAt && (
                        <p className="text-xs text-muted-foreground">
                          Expires {format(new Date(code.expiresAt), "MMM d, yyyy")}
                        </p>
                      )}
                      {!code.expiresAt && (
                        <p className="text-xs text-muted-foreground">No expiry date</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Expired codes */}
          {expiredCodes.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-muted-foreground">
                Recently Expired ({expiredCodes.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {expiredCodes.map((code) => (
                  <Card key={code.id} className="border-border/30 opacity-60">
                    <CardContent className="pt-5">
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-semibold">{code.firm?.name}</span>
                        <Badge variant="secondary" className="text-xs shrink-0">Expired</Badge>
                      </div>
                      <code className="block bg-muted px-3 py-1.5 rounded text-sm font-mono line-through text-muted-foreground">
                        {code.code}
                      </code>
                      {code.expiresAt && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Expired {format(new Date(code.expiresAt), "MMM d, yyyy")}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: submit form */}
        <div>
          <Card className="sticky top-20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Tag className="h-5 w-5 text-emerald-500" />
                <h3 className="font-semibold">Submit a Discount Code</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Know a code that isn&apos;t listed? Submit it and we&apos;ll verify and publish it.
              </p>
              <SubmitCodeForm firms={firms.map((f) => ({ id: f.id, name: f.name }))} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
