import { notFound } from "next/navigation";
import { getAllFirms } from "@/lib/db/queries";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd, FaqSection } from "@/components/seo/json-ld";
import { faqPageSchema, breadcrumbSchema, pairFaqs } from "@/lib/aeo";

export const dynamic = "force-dynamic";

function BoolIcon({ val }: { val: boolean | null | undefined }) {
  if (val == null) return <span className="text-muted-foreground">—</span>;
  return val ? <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" /> : <XCircle className="h-4 w-4 text-muted-foreground mx-auto" />;
}

export async function generateStaticParams() {
  try {
    const firms = await getAllFirms();
    const pairs: { pair: string }[] = [];
    for (let i = 0; i < firms.length; i++) {
      for (let j = i + 1; j < firms.length; j++) {
        pairs.push({ pair: `${firms[i].slug}-vs-${firms[j].slug}` });
      }
    }
    return pairs;
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const [aSlug, bSlug] = pair.split("-vs-");
  if (!aSlug || !bSlug) return {};
  const all = await getAllFirms();
  const a = all.find((f) => f.slug === aSlug);
  const b = all.find((f) => f.slug === bSlug);
  if (!a || !b) return {};
  return {
    title: `${a.name} vs ${b.name} 2026 — Which is Better?`,
    description: `Compare ${a.name} and ${b.name} side by side: drawdown rules, profit targets, payout splits, pricing, and instruments.`,
    alternates: { canonical: `/compare/${pair}` },
  };
}

const ROWS: { label: string; key: (d: any) => React.ReactNode }[] = [
  { label: "Evaluation Model", key: (d) => d?.evaluationModel ?? "—" },
  { label: "Max Drawdown", key: (d) => d?.maxDrawdownPct ? `${d.maxDrawdownPct}%` : "—" },
  { label: "Daily Drawdown", key: (d) => d?.dailyDrawdownPct ? `${d.dailyDrawdownPct}%` : "—" },
  { label: "Profit Target", key: (d) => d?.profitTargetPct ? `${d.profitTargetPct}%` : "—" },
  { label: "Profit Split", key: (d) => d?.payoutSplitPct ? `${d.payoutSplitPct}%` : "—" },
  { label: "Payout Frequency", key: (d) => d?.payoutFrequency ?? "—" },
  { label: "Min Trading Days", key: (d) => d?.minTradingDays ?? "None" },
  { label: "News Trading", key: (d) => <BoolIcon val={d?.newsTrading} /> },
  { label: "Weekend Holding", key: (d) => <BoolIcon val={d?.weekendHolding} /> },
  { label: "EAs Allowed", key: (d) => <BoolIcon val={d?.eaAllowed} /> },
  { label: "Free Retry", key: (d) => <BoolIcon val={d?.hasFreeRetry} /> },
  { label: "Scaling Plan", key: (d) => <BoolIcon val={d?.scalingPlan} /> },
];

function lowestPrice(challenges?: { challengePriceUsd: string }[]) {
  if (!challenges?.length) return null;
  return Math.min(...challenges.map((c) => parseFloat(c.challengePriceUsd)));
}

export default async function FirmPairPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const [aSlug, ...rest] = pair.split("-vs-");
  const bSlug = rest.join("-vs-");

  const all = await getAllFirms();
  const firmA = all.find((f) => f.slug === aSlug);
  const firmB = all.find((f) => f.slug === bSlug);

  if (!firmA || !firmB) notFound();

  const priceA = lowestPrice(firmA.challenges);
  const priceB = lowestPrice(firmB.challenges);
  const faqs = pairFaqs(firmA, firmB);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <JsonLd
        data={[
          ...(faqs.length ? [faqPageSchema(faqs)] : []),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Compare", path: "/compare" },
            { name: `${firmA.name} vs ${firmB.name}`, path: `/compare/${pair}` },
          ]),
        ]}
      />
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {firmA.name} vs {firmB.name}
        </h1>
        <p className="text-muted-foreground">
          Side-by-side comparison of {firmA.name} and {firmB.name} evaluation rules, pricing, and payout structure.
        </p>
      </div>

      <div className="overflow-x-auto mb-10">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-border">
              <th className="text-left py-3 pr-8 text-muted-foreground w-40">Feature</th>
              <th className="text-center py-3 px-6 min-w-[180px]">
                <div className="font-bold text-base">{firmA.name}</div>
                <div className="text-xs text-muted-foreground">From ${priceA ?? "—"}</div>
              </th>
              <th className="text-center py-3 px-6 min-w-[180px]">
                <div className="font-bold text-base">{firmB.name}</div>
                <div className="text-xs text-muted-foreground">From ${priceB ?? "—"}</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-b border-border/40">
                <td className="py-3 pr-8 text-muted-foreground">{row.label}</td>
                <td className="py-3 px-6 text-center">{row.key(firmA.details)}</td>
                <td className="py-3 px-6 text-center">{row.key(firmB.details)}</td>
              </tr>
            ))}
            <tr className="border-b border-border/40">
              <td className="py-3 pr-8 text-muted-foreground">Instruments</td>
              <td className="py-3 px-6 text-center">
                <div className="flex flex-wrap gap-1 justify-center">
                  {(firmA.details?.instruments ?? []).map((i) => (
                    <Badge key={i} variant="outline" className="text-xs capitalize">{i}</Badge>
                  ))}
                </div>
              </td>
              <td className="py-3 px-6 text-center">
                <div className="flex flex-wrap gap-1 justify-center">
                  {(firmB.details?.instruments ?? []).map((i) => (
                    <Badge key={i} variant="outline" className="text-xs capitalize">{i}</Badge>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <td className="py-4" />
              <td className="py-4 px-6 text-center">
                <ButtonLink size="sm" href={`/go/${firmA.slug}?source=compare`} target="_blank" className="w-full">
                  Get Funded <ExternalLink className="ml-1.5 h-3 w-3" />
                </ButtonLink>
                <ButtonLink size="sm" variant="ghost" href={`/firms/${firmA.slug}`} className="w-full mt-1">View Details</ButtonLink>
              </td>
              <td className="py-4 px-6 text-center">
                <ButtonLink size="sm" href={`/go/${firmB.slug}?source=compare`} target="_blank" className="w-full">
                  Get Funded <ExternalLink className="ml-1.5 h-3 w-3" />
                </ButtonLink>
                <ButtonLink size="sm" variant="ghost" href={`/firms/${firmB.slug}`} className="w-full mt-1">View Details</ButtonLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="text-center">
        <ButtonLink variant="outline" href={`/compare?firms=${firmA.slug}&firms=${firmB.slug}`}>
          Compare in full comparison tool →
        </ButtonLink>
      </div>
      <FaqSection faqs={faqs} />
    </div>
  );
}
