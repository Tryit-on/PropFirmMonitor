import { notFound } from "next/navigation";
import { getFirmBySlug, getPayoutStats } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { CheckCircle2, XCircle, ExternalLink, Tag, Shield } from "lucide-react";
import { format } from "date-fns";
import type { Metadata } from "next";
import { JsonLd, FaqSection } from "@/components/seo/json-ld";
import { SITE_URL, faqPageSchema, breadcrumbSchema, firmFaqs } from "@/lib/aeo";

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
    title: `${firm.name} Review 2026 — Rules, Pricing & Discounts`,
    description: `${firm.name} prop firm review: ${firm.details?.evaluationModel} evaluation, ${firm.details?.maxDrawdownPct}% max drawdown, ${firm.details?.payoutSplitPct}% profit split. Latest discount codes and payout reports.`,
    alternates: { canonical: `/firms/${firm.slug}` },
  };
}

function RuleRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between py-2.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right max-w-[60%]">{value}</span>
    </div>
  );
}

function BoolIcon({ val }: { val: boolean | null | undefined }) {
  if (val === null || val === undefined) return <span className="text-muted-foreground">—</span>;
  return val ? (
    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  ) : (
    <XCircle className="h-4 w-4 text-muted-foreground" />
  );
}

const STATUS_COLORS: Record<string, string> = {
  paid: "text-emerald-500",
  delayed: "text-amber-500",
  denied: "text-destructive",
  pending: "text-muted-foreground",
};

export default async function FirmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [firm, payoutStats] = await Promise.all([
    getFirmBySlug(slug),
    (async () => {
      const f = await getFirmBySlug(slug);
      return f ? getPayoutStats(f.id) : null;
    })(),
  ]);

  if (!firm) notFound();

  const d = firm.details;
  const activeCodes = firm.discountCodes?.filter(
    (c) => c.isVerified && (!c.expiresAt || new Date(c.expiresAt) > new Date())
  ) ?? [];
  const recentPayouts = firm.payoutReports?.slice(0, 10) ?? [];
  const faqs = firmFaqs(firm, activeCodes.length);
  const summary = d
    ? `${firm.name} is a prop trading firm${d.headquartersCountry ? ` based in ${d.headquartersCountry}` : ""} offering a ${d.evaluationModel} evaluation${d.maxDrawdownPct ? `, a ${d.maxDrawdownPct}% max drawdown` : ""}${d.payoutSplitPct ? ` and a ${d.payoutSplitPct}% profit split` : ""}.`
    : null;

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: firm.name,
            description: summary ?? `${firm.name} prop trading firm.`,
            ...(d?.founded ? { foundingDate: String(d.founded) } : {}),
            ...(d?.headquartersCountry ? { address: { "@type": "PostalAddress", addressCountry: d.headquartersCountry } } : {}),
            url: `${SITE_URL}/firms/${firm.slug}`,
          },
          ...(faqs.length ? [faqPageSchema(faqs)] : []),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Firms", path: "/firms" },
            { name: firm.name, path: `/firms/${firm.slug}` },
          ]),
        ]}
      />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{firm.name}</h1>
            {d?.evaluationModel && (
              <Badge variant="secondary">{d.evaluationModel}</Badge>
            )}
            {d?.hasFreeRetry && (
              <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                Free Retry
              </Badge>
            )}
          </div>
          {summary && <p className="text-sm mb-1">{summary}</p>}
          <p className="text-muted-foreground">
            {d?.headquartersCountry && `Based in ${d.headquartersCountry}`}
            {d?.founded && ` · Founded ${d.founded}`}
          </p>
        </div>
        <div className="flex gap-3">
          <ButtonLink variant="outline" href={`/compare?firms=${firm.slug}`}>
            Compare
          </ButtonLink>
          <ButtonLink href={`/go/${firm.slug}`} target="_blank">
            Get Funded <ExternalLink className="ml-2 h-4 w-4" />
          </ButtonLink>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main rules */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-500" />
                Evaluation Rules
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border/40">
              <RuleRow label="Evaluation Model" value={d?.evaluationModel ?? "—"} />
              <RuleRow
                label="Max Drawdown"
                value={d?.maxDrawdownPct ? `${d.maxDrawdownPct}%` : "—"}
              />
              <RuleRow
                label="Daily Drawdown"
                value={d?.dailyDrawdownPct ? `${d.dailyDrawdownPct}%` : "—"}
              />
              <RuleRow
                label="Profit Target (Phase 1)"
                value={d?.profitTargetPct ? `${d.profitTargetPct}%` : "—"}
              />
              {d?.profitTargetPhase2Pct && (
                <RuleRow
                  label="Profit Target (Phase 2)"
                  value={`${d.profitTargetPhase2Pct}%`}
                />
              )}
              <RuleRow
                label="Min Trading Days"
                value={d?.minTradingDays ?? "None"}
              />
              <RuleRow
                label="Max Trading Days"
                value={d?.maxTradingDays ?? "Unlimited"}
              />
              <RuleRow label="Leverage" value={d?.leverage ?? "—"} />
              <RuleRow
                label="Instruments"
                value={
                  <div className="flex flex-wrap gap-1 justify-end">
                    {(d?.instruments ?? []).map((i) => (
                      <Badge key={i} variant="outline" className="text-xs capitalize">
                        {i}
                      </Badge>
                    ))}
                  </div>
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Funded Account Rules</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border/40">
              <RuleRow
                label="Profit Split"
                value={d?.payoutSplitPct ? `${d.payoutSplitPct}%` : "—"}
              />
              <RuleRow label="Payout Frequency" value={d?.payoutFrequency ?? "—"} />
              <RuleRow label="News Trading" value={<BoolIcon val={d?.newsTrading} />} />
              <RuleRow label="Weekend Holding" value={<BoolIcon val={d?.weekendHolding} />} />
              <RuleRow label="EAs Allowed" value={<BoolIcon val={d?.eaAllowed} />} />
              <RuleRow
                label="Copy Trading Allowed"
                value={<BoolIcon val={d?.copyTradingAllowed} />}
              />
              <RuleRow label="Scaling Plan" value={<BoolIcon val={d?.scalingPlan} />} />
              <RuleRow label="Free Retry" value={<BoolIcon val={d?.hasFreeRetry} />} />
              {(d?.countryRestrictions ?? []).length > 0 && (
                <RuleRow
                  label="Country Restrictions"
                  value={`${(d?.countryRestrictions ?? []).length} countries restricted`}
                />
              )}
            </CardContent>
          </Card>

          {/* Challenge pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Challenge Pricing</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account Size</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {firm.challenges?.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">
                        ${c.accountSize.toLocaleString()}
                      </TableCell>
                      <TableCell>${c.challengePriceUsd}</TableCell>
                      <TableCell>
                        <ButtonLink size="sm" variant="outline" href={`/go/${firm.slug}?size=${c.accountSize}`} target="_blank">
                          Get Started
                        </ButtonLink>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Payout reports */}
          {recentPayouts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Payout Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Amount</TableHead>
                      <TableHead>Days to Pay</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentPayouts.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>{r.amountUsd ? `$${r.amountUsd}` : "—"}</TableCell>
                        <TableCell>{r.daysToPay ?? "—"}</TableCell>
                        <TableCell>
                          <span className={`text-sm font-medium capitalize ${STATUS_COLORS[r.status ?? "pending"]}`}>
                            {r.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {r.reportDate ? format(new Date(r.reportDate), "MMM d, yyyy") : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-3">
                  <Link
                    href={`/payouts/${firm.slug}`}
                    className="text-sm text-emerald-500 hover:underline"
                  >
                    See all payout reports →
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Payout reputation */}
          {payoutStats && payoutStats.total > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Payout Reputation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-emerald-500 mb-1">
                  {payoutStats.score}%
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Based on {payoutStats.total} verified reports
                </p>
                {payoutStats.avgDays && (
                  <p className="text-sm">
                    Avg. {payoutStats.avgDays} days to pay
                  </p>
                )}
                <Link
                  href={`/payouts/${firm.slug}`}
                  className="text-xs text-emerald-500 hover:underline mt-2 block"
                >
                  View all reports →
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Discount codes */}
          {activeCodes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Tag className="h-4 w-4 text-emerald-500" />
                  Active Discount Codes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeCodes.map((code) => (
                  <div key={code.id} className="p-2 rounded bg-muted/50">
                    <div className="flex items-center justify-between mb-1">
                      <code className="text-sm font-mono font-bold">{code.code}</code>
                      <Badge variant="secondary" className="text-xs">
                        {code.discountPct ? `${code.discountPct}% off` : ""}
                        {code.discountFlatUsd ? `$${code.discountFlatUsd} off` : ""}
                      </Badge>
                    </div>
                    {code.expiresAt && (
                      <p className="text-xs text-muted-foreground">
                        Expires {format(new Date(code.expiresAt), "MMM d, yyyy")}
                      </p>
                    )}
                  </div>
                ))}
                <Link
                  href={`/discounts/${firm.slug}`}
                  className="text-xs text-emerald-500 hover:underline"
                >
                  See all codes + history →
                </Link>
              </CardContent>
            </Card>
          )}

          {/* CTA card */}
          <Card className="bg-emerald-950/10 border-emerald-500/20">
            <CardContent className="pt-6 text-center">
              <p className="text-sm font-medium mb-3">
                Ready to trade with {firm.name}?
              </p>
              <ButtonLink className="w-full" href={`/go/${firm.slug}`} target="_blank">
                Start Challenge <ExternalLink className="ml-2 h-3.5 w-3.5" />
              </ButtonLink>
              <p className="text-xs text-muted-foreground mt-2">
                Affiliate link — we may earn a commission
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
      <FaqSection title={`${firm.name} FAQ`} faqs={faqs} />
    </div>
  );
}
