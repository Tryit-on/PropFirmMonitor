"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button-link";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, ExternalLink, X } from "lucide-react";

type Firm = {
  id: number;
  name: string;
  slug: string;
  affiliateUrl?: string | null;
  details?: {
    maxDrawdownPct?: string | null;
    dailyDrawdownPct?: string | null;
    profitTargetPct?: string | null;
    profitTargetPhase2Pct?: string | null;
    payoutSplitPct?: number | null;
    payoutFrequency?: string | null;
    evaluationModel?: string | null;
    instruments?: string[] | null;
    hasFreeRetry?: boolean | null;
    newsTrading?: boolean | null;
    weekendHolding?: boolean | null;
    eaAllowed?: boolean | null;
    copyTradingAllowed?: boolean | null;
    scalingPlan?: boolean | null;
    minTradingDays?: number | null;
    maxTradingDays?: number | null;
    leverage?: string | null;
  } | null;
  challenges?: { accountSize: number; challengePriceUsd: string }[];
};

function BoolIcon({ val }: { val: boolean | null | undefined }) {
  if (val == null) return <span className="text-muted-foreground">—</span>;
  return val ? (
    <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
  ) : (
    <XCircle className="h-4 w-4 text-muted-foreground mx-auto" />
  );
}

function lowestPrice(challenges?: { challengePriceUsd: string }[]) {
  if (!challenges?.length) return null;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

const ROWS: { label: string; key: (d: Firm["details"]) => React.ReactNode }[] = [
  { label: "Evaluation Model", key: (d) => d?.evaluationModel ?? "—" },
  { label: "Max Drawdown", key: (d) => d?.maxDrawdownPct ? `${d.maxDrawdownPct}%` : "—" },
  { label: "Daily Drawdown", key: (d) => d?.dailyDrawdownPct ? `${d.dailyDrawdownPct}%` : "—" },
  { label: "Profit Target P1", key: (d) => d?.profitTargetPct ? `${d.profitTargetPct}%` : "—" },
  { label: "Profit Target P2", key: (d) => d?.profitTargetPhase2Pct ? `${d.profitTargetPhase2Pct}%` : "N/A" },
  { label: "Min Trading Days", key: (d) => d?.minTradingDays ?? "None" },
  { label: "Max Trading Days", key: (d) => d?.maxTradingDays ?? "Unlimited" },
  { label: "Profit Split", key: (d) => d?.payoutSplitPct ? `${d.payoutSplitPct}%` : "—" },
  { label: "Payout Frequency", key: (d) => d?.payoutFrequency ?? "—" },
  { label: "Leverage", key: (d) => d?.leverage ?? "—" },
  { label: "News Trading", key: (d) => <BoolIcon val={d?.newsTrading} /> },
  { label: "Weekend Holding", key: (d) => <BoolIcon val={d?.weekendHolding} /> },
  { label: "EAs Allowed", key: (d) => <BoolIcon val={d?.eaAllowed} /> },
  { label: "Copy Trading", key: (d) => <BoolIcon val={d?.copyTradingAllowed} /> },
  { label: "Scaling Plan", key: (d) => <BoolIcon val={d?.scalingPlan} /> },
  { label: "Free Retry", key: (d) => <BoolIcon val={d?.hasFreeRetry} /> },
];

export function CompareClient({ firms }: { firms: Firm[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    const slugs = searchParams.getAll("firms").slice(0, 4);
    if (slugs.length) setSelected(slugs);
  }, [searchParams]);

  function toggleFirm(slug: string) {
    setSelected((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 4
        ? [...prev, slug]
        : prev;
      const params = new URLSearchParams();
      next.forEach((s) => params.append("firms", s));
      router.replace(`${pathname}?${params.toString()}`);
      return next;
    });
  }

  const selectedFirms = selected
    .map((s) => firms.find((f) => f.slug === s))
    .filter(Boolean) as Firm[];

  return (
    <div>
      {/* Firm selector */}
      <div className="mb-8">
        <p className="text-sm text-muted-foreground mb-3">
          {selected.length}/4 firms selected
        </p>
        <div className="flex flex-wrap gap-2">
          {firms.map((f) => (
            <button
              key={f.id}
              onClick={() => toggleFirm(f.slug)}
              disabled={!selected.includes(f.slug) && selected.length >= 4}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                selected.includes(f.slug)
                  ? "bg-emerald-500 text-white border-emerald-500"
                  : selected.length >= 4
                  ? "opacity-40 cursor-not-allowed border-border text-muted-foreground"
                  : "border-border hover:border-emerald-500/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      {selectedFirms.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          Select at least 2 firms above to compare them.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 pr-4 font-medium text-muted-foreground w-40">
                  Feature
                </th>
                {selectedFirms.map((f) => (
                  <th key={f.id} className="text-center py-3 px-4 min-w-[180px]">
                    <div className="flex items-center justify-center gap-2">
                      <span className="font-semibold">{f.name}</span>
                      <button
                        onClick={() => toggleFirm(f.slug)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-1">
                      <span className="text-xs text-muted-foreground">
                        From ${lowestPrice(f.challenges) ?? "—"}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-b border-border/40 hover:bg-muted/20">
                  <td className="py-3 pr-4 text-muted-foreground">{row.label}</td>
                  {selectedFirms.map((f) => (
                    <td key={f.id} className="py-3 px-4 text-center">
                      {row.key(f.details)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="py-4 pr-4 text-muted-foreground font-medium">Instruments</td>
                {selectedFirms.map((f) => (
                  <td key={f.id} className="py-4 px-4 text-center">
                    <div className="flex flex-wrap gap-1 justify-center">
                      {(f.details?.instruments ?? []).map((i) => (
                        <Badge key={i} variant="outline" className="text-xs capitalize">
                          {i}
                        </Badge>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="border-t-2 border-border">
                <td className="py-4 pr-4" />
                {selectedFirms.map((f) => (
                  <td key={f.id} className="py-4 px-4 text-center">
                    <ButtonLink size="sm" href={`/go/${f.slug}`} target="_blank" className="w-full">
                      Get Funded <ExternalLink className="ml-1.5 h-3 w-3" />
                    </ButtonLink>
                    <ButtonLink size="sm" variant="ghost" href={`/firms/${f.slug}`} className="w-full mt-1">View details</ButtonLink>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
