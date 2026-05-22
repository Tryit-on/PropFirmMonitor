import { getAllFirms } from "@/lib/db/queries";
import { FirmCard } from "@/components/firms/firm-card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Best Prop Firms 2026 — Top Rated Prop Trading Companies",
  description:
    "The best prop trading firms in 2026 ranked by rules, payout reputation, and trader satisfaction. Updated monthly.",
};

const CATEGORIES = [
  { slug: "forex", label: "Best for Forex" },
  { slug: "futures", label: "Best for Futures" },
  { slug: "instant-funded", label: "Instant Funded" },
  { slug: "beginners", label: "Best for Beginners" },
  { slug: "high-drawdown", label: "Most Lenient Drawdown" },
];

export default async function BestPropFirmsPage() {
  const firms = await getAllFirms();
  const topFirms = [...firms]
    .sort(
      (a, b) =>
        (b.details?.payoutSplitPct ?? 0) - (a.details?.payoutSplitPct ?? 0)
    )
    .slice(0, 6);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-3">Best Prop Firms 2026</h1>
        <p className="text-muted-foreground max-w-2xl">
          The top-rated prop trading firms ranked by rules, payout split, and trader payout reputation. Updated regularly.
        </p>
      </div>

      {/* Category links */}
      <div className="flex flex-wrap gap-2 mb-10">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/best-prop-firms/${c.slug}`}>
            <Badge variant="outline" className="hover:border-emerald-500 transition-colors cursor-pointer px-4 py-1.5 text-sm">
              {c.label}
            </Badge>
          </Link>
        ))}
      </div>

      <h2 className="text-xl font-semibold mb-5">Top Firms by Payout Split</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
        {topFirms.map((f) => (
          <FirmCard key={f.id} firm={f} />
        ))}
      </div>

      <div className="prose prose-sm max-w-3xl">
        <h2>How We Rank Prop Firms</h2>
        <p>
          We assess prop firms across six dimensions: challenge cost, drawdown rules, profit targets,
          payout split, payout speed, and trader-reported payout reputation. Our scoring model weights
          these based on what traders have told us matters most.
        </p>
      </div>
    </div>
  );
}
