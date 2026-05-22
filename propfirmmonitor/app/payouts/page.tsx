import { getAllPayoutStats } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Shield, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prop Firm Payout Tracker 2026 — Is [Firm] Paying Out?",
  description:
    "Crowd-sourced payout reports for 20+ prop firms. See which firms pay on time, which are delayed, and real trader experiences.",
};

function ReputationBadge({ score }: { score: number | null }) {
  if (score === null) return <Badge variant="secondary">No data</Badge>;
  if (score >= 90) return (
    <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1">
      <CheckCircle2 className="h-3 w-3" /> Excellent {score}%
    </Badge>
  );
  if (score >= 70) return (
    <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 gap-1">
      <AlertTriangle className="h-3 w-3" /> Fair {score}%
    </Badge>
  );
  return (
    <Badge className="bg-destructive/10 text-destructive border-destructive/20 gap-1">
      <XCircle className="h-3 w-3" /> Poor {score}%
    </Badge>
  );
}

export default async function PayoutsPage() {
  const stats = await getAllPayoutStats();
  const sorted = [...stats].sort((a, b) => {
    if (a.stats.score === null && b.stats.score === null) return 0;
    if (a.stats.score === null) return 1;
    if (b.stats.score === null) return -1;
    return b.stats.score - a.stats.score;
  });

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Prop Firm Payout Tracker</h1>
        <p className="text-muted-foreground max-w-2xl">
          Crowd-sourced payout reports from real traders. See which firms pay on time and which ones to watch.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map(({ firm, stats: s }) => (
          <Link key={firm.id} href={`/payouts/${firm.slug}`}>
            <Card className="hover:border-border transition-colors cursor-pointer border-border/50 h-full">
              <CardContent className="pt-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold">{firm.name}</h3>
                  <ReputationBadge score={s.score} />
                </div>
                {s.total > 0 ? (
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>{s.total} verified report{s.total !== 1 ? "s" : ""}</p>
                    <p>{s.paidOnTime} paid on time ({s.paidOnTime} / {s.total})</p>
                    {s.avgDays && <p>Avg. {s.avgDays} days to pay</p>}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No reports yet. Be the first to submit.</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
