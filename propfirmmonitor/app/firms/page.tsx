import { Suspense } from "react";
import { getAllFirms } from "@/lib/db/queries";
import { getAllPayoutStats } from "@/lib/db/queries";
import { FirmCard } from "@/components/firms/firm-card";
import { FirmFilters } from "@/components/firms/firm-filters";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Prop Trading Firms 2026",
  description:
    "Compare 20+ prop firms side by side. Filter by instruments, drawdown rules, account size, payout split, and more.",
};

type SearchParams = {
  sort?: string;
  model?: string | string[];
  instrument?: string | string[];
  size?: string | string[];
  freeRetry?: string;
};

function toArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

function lowestPrice(
  challenges: { accountSize: number; challengePriceUsd: string }[]
): number {
  if (!challenges.length) return Infinity;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

type FirmWithDetails = Awaited<ReturnType<typeof getAllFirms>>[number];

function applyFilters(
  firms: FirmWithDetails[],
  searchParams: SearchParams
): FirmWithDetails[] {
  let filtered = [...firms];

  const models = toArray(searchParams.model);
  const instruments = toArray(searchParams.instrument);
  const sizes = toArray(searchParams.size);

  if (models.length) {
    filtered = filtered.filter((f) =>
      models.includes(f.details?.evaluationModel ?? "")
    );
  }

  if (instruments.length) {
    filtered = filtered.filter((f) =>
      instruments.some((i) => (f.details?.instruments ?? []).includes(i))
    );
  }

  if (sizes.length) {
    filtered = filtered.filter((f) => {
      const maxSize = Math.max(0, ...(f.challenges?.map((c) => c.accountSize) ?? []));
      return sizes.some((s) => {
        if (s === "small") return maxSize <= 25000;
        if (s === "mid") return maxSize > 25000 && maxSize <= 100000;
        if (s === "large") return maxSize > 100000 && maxSize <= 200000;
        if (s === "xlarge") return maxSize > 200000;
        return true;
      });
    });
  }

  if (searchParams.freeRetry === "1") {
    filtered = filtered.filter((f) => f.details?.hasFreeRetry);
  }

  const sort = searchParams.sort ?? "name_asc";
  filtered.sort((a, b) => {
    if (sort === "price_asc") return lowestPrice(a.challenges) - lowestPrice(b.challenges);
    if (sort === "payout_desc")
      return (b.details?.payoutSplitPct ?? 0) - (a.details?.payoutSplitPct ?? 0);
    if (sort === "drawdown_desc")
      return (
        parseFloat(b.details?.maxDrawdownPct ?? "0") -
        parseFloat(a.details?.maxDrawdownPct ?? "0")
      );
    return a.name.localeCompare(b.name);
  });

  return filtered;
}

export default async function FirmsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [allFirms, payoutStats] = await Promise.all([
    getAllFirms(),
    getAllPayoutStats(),
  ]);

  const filtered = applyFilters(allFirms, params);

  const reputationMap = new Map(
    payoutStats.map((p) => [p.firm.id, p.stats.score])
  );

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Compare Prop Firms</h1>
        <p className="text-muted-foreground">
          {filtered.length} firm{filtered.length !== 1 ? "s" : ""} matching your criteria
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <Suspense>
          <FirmFilters />
        </Suspense>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((firm) => (
            <FirmCard
              key={firm.id}
              firm={firm}
              reputationScore={reputationMap.get(firm.id)}
            />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              No firms match your current filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
