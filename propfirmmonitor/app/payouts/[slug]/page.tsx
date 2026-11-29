import { notFound } from "next/navigation";
import { getFirmBySlug, getPayoutStats } from "@/lib/db/queries";
import { db } from "@/lib/db";
import { payoutReports } from "@/lib/db/schema";
import { and, eq, desc } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { PayoutReportForm } from "./payout-report-form";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, XCircle, Clock } from "lucide-react";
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
    title: `${firm.name} Payout Reviews 2026 — Is ${firm.name} Paying Out?`,
    alternates: { canonical: `/payouts/${firm.slug}` },
    description: `Real ${firm.name} payout reports from traders. See if ${firm.name} is paying out, how fast, and what other traders have experienced.`,
  };
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  paid: { label: "Paid", color: "text-emerald-500", icon: CheckCircle2 },
  delayed: { label: "Delayed", color: "text-amber-500", icon: AlertTriangle },
  denied: { label: "Denied", color: "text-destructive", icon: XCircle },
  pending: { label: "Pending", color: "text-muted-foreground", icon: Clock },
};

export default async function FirmPayoutsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const firm = await getFirmBySlug(slug);
  if (!firm) notFound();

  const [stats, reports] = await Promise.all([
    getPayoutStats(firm.id),
    db
      .select()
      .from(payoutReports)
      .where(and(eq(payoutReports.firmId, firm.id), eq(payoutReports.verified, true)))
      .orderBy(desc(payoutReports.reportDate))
      .limit(50),
  ]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-4">
        <Link href="/payouts" className="text-sm text-muted-foreground hover:text-foreground">
          ← All firms
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-2">
        {firm.name} Payout Reviews
      </h1>
      <p className="text-muted-foreground mb-8">
        Real payout experiences from traders. Is {firm.name} paying out? See below.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Aggregate stats */}
          {stats.total > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold text-emerald-500">{stats.score}%</p>
                  <p className="text-xs text-muted-foreground">Paid on time</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total reports</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold">{stats.avgDays ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">Avg. days to pay</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Report feed */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Payout Reports</h2>
            {reports.length === 0 ? (
              <div className="text-center py-12 border border-dashed rounded-lg text-muted-foreground">
                No verified reports yet. Be the first to submit.
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => {
                  const cfg = STATUS_CONFIG[r.status ?? "pending"];
                  const Icon = cfg.icon;
                  return (
                    <Card key={r.id} className="border-border/40">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Icon className={`h-4 w-4 ${cfg.color}`} />
                            <span className={`text-sm font-medium ${cfg.color}`}>{cfg.label}</span>
                            {r.amountUsd && (
                              <Badge variant="outline" className="text-xs">
                                ~${parseFloat(r.amountUsd).toLocaleString()}
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {r.reportDate ? format(new Date(r.reportDate), "MMM d, yyyy") : ""}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {r.daysToPay && (
                            <p>Paid in {r.daysToPay} day{r.daysToPay !== 1 ? "s" : ""}</p>
                          )}
                          {r.notes && <p className="mt-1 italic">&ldquo;{r.notes}&rdquo;</p>}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* FAQ */}
          <div className="space-y-3 pt-4">
            <h2 className="text-lg font-semibold">FAQ</h2>
            <details className="border-b border-border/40 pb-3">
              <summary className="text-sm font-medium cursor-pointer">
                Is {firm.name} paying out in 2026?
              </summary>
              <p className="text-sm text-muted-foreground mt-2">
                Based on {stats.total} verified reports, {firm.name} has a {stats.score ?? "unknown"}% on-time payout rate.
                {stats.avgDays ? ` Average time to pay is ${stats.avgDays} days.` : ""}
              </p>
            </details>
            <details className="border-b border-border/40 pb-3">
              <summary className="text-sm font-medium cursor-pointer">
                How do I submit a payout report?
              </summary>
              <p className="text-sm text-muted-foreground mt-2">
                Use the form on this page. Reports are reviewed by our team before being published to prevent spam.
              </p>
            </details>
          </div>
        </div>

        {/* Sidebar: submit form */}
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-sm">Submit a Payout Report</CardTitle>
            </CardHeader>
            <CardContent>
              <PayoutReportForm firmId={firm.id} firmName={firm.name} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
