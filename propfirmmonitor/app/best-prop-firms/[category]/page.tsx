import { notFound } from "next/navigation";
import { getAllFirms } from "@/lib/db/queries";
import { FirmCard } from "@/components/firms/firm-card";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { itemListSchema, breadcrumbSchema } from "@/lib/aeo";

export const dynamic = "force-dynamic";

const CATEGORY_CONFIG: Record<string, {
  title: string;
  description: string;
  filter: (f: Awaited<ReturnType<typeof getAllFirms>>[number]) => boolean;
  sort: (a: Awaited<ReturnType<typeof getAllFirms>>[number], b: Awaited<ReturnType<typeof getAllFirms>>[number]) => number;
}> = {
  forex: {
    title: "Best Prop Firms for Forex Trading 2026",
    description: "The best prop firms for forex traders in 2026. Compare drawdown rules, leverage, and payout splits for major and exotic pairs.",
    filter: (f) => (f.details?.instruments ?? []).includes("forex"),
    sort: (a, b) => (b.details?.payoutSplitPct ?? 0) - (a.details?.payoutSplitPct ?? 0),
  },
  futures: {
    title: "Best Prop Firms for Futures Trading 2026",
    description: "Top-rated prop firms for futures traders. Compare evaluation rules, contract support, and payout structures for CME futures.",
    filter: (f) => (f.details?.instruments ?? []).includes("futures"),
    sort: (a, b) => (b.details?.payoutSplitPct ?? 0) - (a.details?.payoutSplitPct ?? 0),
  },
  "instant-funded": {
    title: "Best Instant Funded Prop Firms 2026",
    description: "Prop firms that fund you immediately — no evaluation required. Compare instant funded accounts by cost, drawdown rules, and profit split.",
    filter: (f) => f.details?.evaluationModel === "instant",
    sort: (a, b) => (b.details?.payoutSplitPct ?? 0) - (a.details?.payoutSplitPct ?? 0),
  },
  beginners: {
    title: "Best Prop Firms for Beginner Traders 2026",
    description: "Prop firms with the most beginner-friendly rules — lower challenge prices, free retry options, and generous drawdown limits.",
    filter: (f) => f.details?.hasFreeRetry === true || parseFloat(f.details?.maxDrawdownPct ?? "0") >= 8,
    sort: (a, b) => {
      const priceA = Math.min(...(a.challenges?.map((c) => parseFloat(c.challengePriceUsd)) ?? [Infinity]));
      const priceB = Math.min(...(b.challenges?.map((c) => parseFloat(c.challengePriceUsd)) ?? [Infinity]));
      return priceA - priceB;
    },
  },
  "high-drawdown": {
    title: "Prop Firms with the Most Lenient Drawdown Rules 2026",
    description: "Prop firms offering the highest max drawdown allowance. Best for aggressive traders who need room to trade.",
    filter: (f) => parseFloat(f.details?.maxDrawdownPct ?? "0") >= 8,
    sort: (a, b) =>
      parseFloat(b.details?.maxDrawdownPct ?? "0") - parseFloat(a.details?.maxDrawdownPct ?? "0"),
  },
};

export async function generateStaticParams() {
  return Object.keys(CATEGORY_CONFIG).map((cat) => ({ category: cat }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cfg = CATEGORY_CONFIG[category];
  if (!cfg) return {};
  return {
    title: cfg.title,
    description: cfg.description,
    alternates: { canonical: `/best-prop-firms/${category}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cfg = CATEGORY_CONFIG[category];
  if (!cfg) notFound();

  const allFirms = await getAllFirms();
  const filtered = allFirms.filter(cfg.filter).sort(cfg.sort);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <JsonLd
        data={[
          itemListSchema(cfg.title, filtered.map((f) => ({ name: f.name, path: `/firms/${f.slug}` }))),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Best prop firms", path: "/best-prop-firms" },
            { name: cfg.title, path: `/best-prop-firms/${category}` },
          ]),
        ]}
      />
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-3">{cfg.title}</h1>
        <p className="text-muted-foreground max-w-2xl">{cfg.description}</p>
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground">No firms match this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((f) => (
            <FirmCard key={f.id} firm={f} />
          ))}
        </div>
      )}
    </div>
  );
}
