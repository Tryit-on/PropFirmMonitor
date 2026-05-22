import { Suspense } from "react";
import type { Metadata } from "next";
import { CompareClient } from "./compare-client";
import { getAllFirms } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Prop Firms Side by Side",
  description:
    "Compare up to 4 prop trading firms side by side — drawdown rules, profit targets, payout splits, pricing, and more.",
};

export default async function ComparePage() {
  const firms = await getAllFirms();
  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Compare Prop Firms</h1>
        <p className="text-muted-foreground">
          Select up to 4 firms to compare side by side.
        </p>
      </div>
      <Suspense>
        <CompareClient firms={firms} />
      </Suspense>
    </div>
  );
}
